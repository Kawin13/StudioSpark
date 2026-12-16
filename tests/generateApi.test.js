import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGenerateHandler,
  resolveModelName,
  resolveTimeoutMs,
} from '../api/generate.js';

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

const VALID_AI_PAYLOAD = {
  titleSuggestions: [
    'Midnight Signal — Official Synthwave Visualizer',
    'Midnight Signal | Late-Night Analog Synth Drive',
    'Enter Midnight Signal: Nocturnal Synthwave Session',
    'Midnight Signal (Visualizer) — Synthwave Premiere',
    'Nocturnal Drive: Midnight Signal Official Release',
  ],
  recommendedTitle: 'Midnight Signal — Official Synthwave Visualizer',
  recommendationReason: 'Balances genre discovery with clear format framing for late-night listeners.',
  creativeDirectionSummary:
    'Positions the release as a tactile, nocturnal synthwave piece built for late-night listening sessions.',
  description:
    'Experience Midnight Signal — a nocturnal synthwave release built for late-night listening.',
  hashtags: ['#MidnightSignal', '#Synthwave', '#ElectronicMusic', '#NightDrive', '#Visualizer'],
};

test('resolveModelName maps short aliases and defaults cleanly', () => {
  assert.equal(resolveModelName('hydrogen'), 'gemini-4-hydrogen');
  assert.equal(resolveModelName('gemini-3.5-flash'), 'gemini-3.5-flash');
  assert.equal(resolveModelName(''), 'gemini-3.1-flash-lite');
});

test('resolveTimeoutMs defaults to 18000ms and clamps safely under Vercel 25s ceiling', () => {
  assert.equal(resolveTimeoutMs(undefined), 18000);
  assert.equal(resolveTimeoutMs('invalid'), 18000);
  assert.equal(resolveTimeoutMs('30000'), 23000);
  assert.equal(resolveTimeoutMs('500'), 1000);
  assert.equal(resolveTimeoutMs('7500'), 7500);
});

test('generate handler rejects non-POST requests with 405', async () => {
  const handler = createGenerateHandler({ apiKey: 'test-key' });
  const res = createMockRes();
  await handler({ method: 'GET', headers: {} }, res);

  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.allow, 'POST');
  assert.equal(res.json.error.code, 'METHOD_NOT_ALLOWED');
});

test('generate handler rejects oversized payloads with 413', async () => {
  const handler = createGenerateHandler({ apiKey: 'test-key' });
  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { ...VALID_BRIEF, context: 'x'.repeat(17000) },
    },
    res
  );

  assert.equal(res.statusCode, 413);
  assert.equal(res.json.error.code, 'PAYLOAD_TOO_LARGE');
});

test('generate handler enforces server-side brief validation (400)', async () => {
  const handler = createGenerateHandler({ apiKey: 'test-key' });
  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { releaseType: 'music', title: '' },
    },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.json.error.code, 'VALIDATION_ERROR');
  assert.ok(res.json.error.fieldErrors.title);
  assert.ok(res.json.error.fieldErrors.genre);
});

test('generate handler returns 500 without exposing credentials when API key is missing', async () => {
  const handler = createGenerateHandler({ apiKey: '' });
  const res = createMockRes();
  await handler(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: VALID_BRIEF,
    },
    res
  );

  assert.equal(res.statusCode, 500);
  assert.equal(res.json.error.code, 'SERVER_MISCONFIGURED');
  assert.equal(JSON.stringify(res.json).includes('GEMINI_API_KEY'), false);
});

test('generate handler enforces rate limit with 429 and Retry-After', async () => {
  const mockAi = {
    models: {
      generateContent: async () => ({
        candidates: [{ finishReason: 'STOP' }],
        text: JSON.stringify(VALID_AI_PAYLOAD),
      }),
    },
  };
  const handler = createGenerateHandler({
    aiClient: mockAi,
    rateLimit: { windowMs: 60000, maxRequests: 1 },
  });

  const res1 = createMockRes();
  await handler(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.10' },
      body: VALID_BRIEF,
    },
    res1
  );
  assert.equal(res1.statusCode, 200);

  const res2 = createMockRes();
  await handler(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.10' },
      body: VALID_BRIEF,
    },
    res2
  );
  assert.equal(res2.statusCode, 429);
  assert.equal(res2.json.error.code, 'RATE_LIMITED');
  assert.equal(res2.json.error.retryable, true);
  assert.ok(Number(res2.headers['retry-after']) >= 1);
});

test('generate handler returns 502 when AI returns malformed JSON or incomplete structure', async () => {
  const badJsonAi = {
    models: {
      generateContent: async () => ({
        candidates: [{ finishReason: 'STOP' }],
        text: '{not valid json',
      }),
    },
  };

  const handler1 = createGenerateHandler({ aiClient: badJsonAi });
  const res1 = createMockRes();
  await handler1(
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: VALID_BRIEF },
    res1
  );
  assert.equal(res1.statusCode, 502);
  assert.equal(res1.json.error.code, 'AI_MALFORMED_RESPONSE');
  assert.equal(res1.json.error.retryable, true);

  const safetyAi = {
    models: {
      generateContent: async () => ({
        candidates: [{ finishReason: 'SAFETY' }],
        text: '',
      }),
    },
  };

  const handler2 = createGenerateHandler({ aiClient: safetyAi });
  const res2 = createMockRes();
  await handler2(
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: VALID_BRIEF },
    res2
  );
  assert.equal(res2.statusCode, 502);
  assert.equal(res2.json.error.code, 'AI_INCOMPLETE_RESPONSE');
});

test('generate handler maps upstream timeout to 504 retryable error', async () => {
  const timeoutAi = {
    models: {
      generateContent: async () => {
        const err = new Error('Timed out');
        err.name = 'TimeoutError';
        throw err;
      },
    },
  };

  const handler = createGenerateHandler({ aiClient: timeoutAi });
  const res = createMockRes();
  await handler(
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: VALID_BRIEF },
    res
  );

  assert.equal(res.statusCode, 504);
  assert.equal(res.json.error.code, 'AI_TIMEOUT');
  assert.equal(res.json.error.retryable, true);
});

test('generate handler returns 200 with validated structured AI data', async () => {
  const okAi = {
    models: {
      generateContent: async () => ({
        candidates: [{ finishReason: 'STOP' }],
        text: JSON.stringify(VALID_AI_PAYLOAD),
      }),
    },
  };

  const handler = createGenerateHandler({ aiClient: okAi, model: 'gemini-3.5-flash' });
  const res = createMockRes();
  await handler(
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: VALID_BRIEF },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['cache-control'], 'no-store');
  assert.equal(res.json.data.titleSuggestions.length, 5);
  assert.equal(res.json.data.creativeDirectionSummary, VALID_AI_PAYLOAD.creativeDirectionSummary);
  assert.ok(res.json.meta.generatedAt);
});

test('generate handler supports targeted section regeneration and rejects invalid section', async () => {
  const mockAi = {
    models: {
      generateContent: async () => ({
        candidates: [{ finishReason: 'STOP' }],
        text: JSON.stringify({ description: 'Fresh regenerated description.' }),
      }),
    },
  };

  const handler = createGenerateHandler({ aiClient: mockAi });
  const okRes = createMockRes();
  await handler(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { brief: VALID_BRIEF, section: 'description', hints: { preferredTitle: 'Midnight Signal' } },
    },
    okRes
  );
  assert.equal(okRes.statusCode, 200);
  assert.equal(okRes.json.data.description, 'Fresh regenerated description.');
  assert.equal(okRes.json.meta.section, 'description');

  const badSectionRes = createMockRes();
  await handler(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { brief: VALID_BRIEF, section: 'invalid_section' },
    },
    badSectionRes
  );
  assert.equal(badSectionRes.statusCode, 400);
  assert.equal(badSectionRes.json.error.code, 'VALIDATION_ERROR');
});

test('generate handler recovers from transient 503 with bounded retry and strips JSON code fences', async () => {
  let attempts = 0;
  const modelsSeen = [];
  const flakyAi = {
    models: {
      generateContent: async ({ model }) => {
        attempts += 1;
        modelsSeen.push(model);
        if (attempts === 1) {
          const err = new Error('Service unavailable');
          err.status = 503;
          throw err;
        }
        return {
          candidates: [{ finishReason: 'STOP' }],
          text: `\`\`\`json\n${JSON.stringify(VALID_AI_PAYLOAD)}\n\`\`\``,
        };
      },
    },
  };

  const handler = createGenerateHandler({ aiClient: flakyAi, model: 'gemini-3.5-flash' });
  const res = createMockRes();
  await handler(
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: VALID_BRIEF },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(attempts, 2);
  assert.deepEqual(modelsSeen, ['gemini-3.5-flash', 'gemini-3.1-flash-lite']);
  assert.equal(res.json.data.titleSuggestions.length, 5);
});

test('generate handler maps 400 API key invalid error to non-retryable AI_AUTH_ERROR', async () => {
  const badKeyAi = {
    models: {
      generateContent: async () => {
        const err = new Error('API key not valid. Please pass a valid API key.');
        err.status = 400;
        throw err;
      },
    },
  };

  const handler = createGenerateHandler({ aiClient: badKeyAi });
  const res = createMockRes();
  await handler(
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: VALID_BRIEF },
    res
  );

  assert.equal(res.statusCode, 502);
  assert.equal(res.json.error.code, 'AI_AUTH_ERROR');
  assert.equal(res.json.error.retryable, false);
});
