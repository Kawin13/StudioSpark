import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildThumbnailPrompt,
  createGenerateThumbnailHandler,
  resolveImageModelName,
} from '../api/generate-thumbnail.js';

function createMockRes() {
  const headers = {};
  let body = '';
  return {
    statusCode: 200,
    setHeader(name, value) {
      headers[name.toLowerCase()] = value;
    },
    end(chunk = '') {
      body += chunk;
    },
    get json() {
      return body ? JSON.parse(body) : null;
    },
    headers,
  };
}

const VALID_BRIEF = {
  releaseType: 'music',
  title: 'Midnight Signal',
  genre: 'Electronic / Synthwave',
  mood: 'Nocturnal, driving',
  targetAudience: 'Late-night electronic listeners',
};

const FAKE_PNG_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

test('resolveImageModelName defaults cleanly to gemini-3.1-flash-lite-image', () => {
  assert.equal(resolveImageModelName(''), 'gemini-3.1-flash-lite-image');
  assert.equal(resolveImageModelName('gemini-2.5-flash-image'), 'gemini-2.5-flash-image');
});

test('buildThumbnailPrompt produces distinct non-hardcoded prompts for different briefs and variation seeds', () => {
  const p1 = buildThumbnailPrompt(VALID_BRIEF, 'Midnight Signal (Visualizer)', 'seed-alpha-1');
  const p2 = buildThumbnailPrompt(VALID_BRIEF, 'Midnight Signal (Visualizer)', 'seed-beta-2');
  const pFilm = buildThumbnailPrompt(
    { ...VALID_BRIEF, releaseType: 'film', title: 'Glass Harbor', genre: 'Narrative Short' },
    'Glass Harbor Trailer',
    'seed-alpha-1'
  );

  assert.ok(p1.includes('Midnight Signal'));
  assert.ok(p1.includes('seed-alpha-1'));
  assert.notEqual(p1, p2);
  assert.ok(pFilm.includes('film / video release'));
  assert.ok(p1.includes('music release'));
});

test('thumbnail handler rejects non-POST (405) and invalid brief (400)', async () => {
  const handler = createGenerateThumbnailHandler({ apiKey: 'test-key' });

  const getRes = createMockRes();
  await handler({ method: 'GET', headers: {} }, getRes);
  assert.equal(getRes.statusCode, 405);

  const badRes = createMockRes();
  await handler(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { brief: { releaseType: 'music', title: '' } },
    },
    badRes
  );
  assert.equal(badRes.statusCode, 400);
  assert.equal(badRes.json.error.code, 'VALIDATION_ERROR');
});

test('thumbnail handler returns 500 without exposing secrets when API key is missing', async () => {
  const handler = createGenerateThumbnailHandler({ apiKey: '' });
  const res = createMockRes();
  await handler(
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: { brief: VALID_BRIEF } },
    res
  );

  assert.equal(res.statusCode, 500);
  assert.equal(res.json.error.code, 'SERVER_MISCONFIGURED');
  assert.equal(JSON.stringify(res.json).includes('GEMINI_API_KEY'), false);
});

test('thumbnail handler maps 429 quota error clearly without hardcoding fallback imagery', async () => {
  const quotaClient = {
    models: {
      generateContent: async () => {
        const err = new Error('Quota exceeded');
        err.status = 429;
        throw err;
      },
    },
  };

  const handler = createGenerateThumbnailHandler({ aiClient: quotaClient });
  const res = createMockRes();
  await handler(
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: { brief: VALID_BRIEF } },
    res
  );

  assert.equal(res.statusCode, 429);
  assert.equal(res.json.error.code, 'RATE_LIMITED');
  assert.ok(res.json.error.message.includes('Google AI Studio'));
});

test('thumbnail handler returns 502 on SAFETY block or missing inlineData', async () => {
  const emptyClient = {
    models: {
      generateContent: async () => ({
        candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'No image generated' }] } }],
      }),
    },
  };

  const handler = createGenerateThumbnailHandler({ aiClient: emptyClient });
  const res = createMockRes();
  await handler(
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: { brief: VALID_BRIEF } },
    res
  );

  assert.equal(res.statusCode, 502);
  assert.equal(res.json.error.code, 'AI_MALFORMED_RESPONSE');
});

test('thumbnail handler returns 200 with inlineData image and recovers from transient 503', async () => {
  let attempts = 0;
  const modelsSeen = [];
  const promptsSeen = [];

  const flakyClient = {
    models: {
      generateContent: async ({ model, contents }) => {
        attempts += 1;
        modelsSeen.push(model);
        promptsSeen.push(contents);
        if (attempts === 1) {
          const err = new Error('High demand');
          err.status = 503;
          throw err;
        }
        return {
          candidates: [
            {
              finishReason: 'STOP',
              content: {
                parts: [{ inlineData: { mimeType: 'image/png', data: FAKE_PNG_B64 } }],
              },
            },
          ],
        };
      },
    },
  };

  const handler = createGenerateThumbnailHandler({
    aiClient: flakyClient,
    model: 'gemini-3.1-flash-lite-image',
  });
  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { brief: VALID_BRIEF, selectedTitle: 'Midnight Signal — Visual', variationSeed: 'v-99' },
    },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.deepEqual(modelsSeen, ['gemini-3.1-flash-lite-image', 'gemini-2.5-flash-image']);
  assert.equal(res.json.data.mimeType, 'image/png');
  assert.equal(res.json.data.imageBase64, FAKE_PNG_B64);
  assert.ok(res.json.data.dataUrl.startsWith('data:image/png;base64,'));
  assert.ok(promptsSeen[0].includes('v-99'));
});
