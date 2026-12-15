import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ApiRequestError,
  generateReleaseContent,
  generateThumbnailImage,
} from '../src/services/releaseApi.js';

const SAMPLE_BRIEF = {
  releaseType: 'film',
  title: 'The Last Projectionist',
  genre: 'Narrative Short',
  mood: 'Tense, atmospheric',
  targetAudience: 'Independent film fans',
};

test('generateReleaseContent returns parsed data on 200 OK', async () => {
  const mockFetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({
      data: {
        titleSuggestions: ['1', '2', '3', '4', '5'],
        recommendedTitle: '1',
        recommendationReason: 'Strong hook.',
        creativeDirectionSummary: 'Atmospheric cinema framing.',
        description: 'Watch the official short.',
        hashtags: ['#ShortFilm', '#Cinema', '#IndieFilm'],
      },
      meta: { generatedAt: '2026-12-15T00:00:00.000Z' },
    }),
  });

  const result = await generateReleaseContent(SAMPLE_BRIEF, { fetchImpl: mockFetch });
  assert.equal(result.data.titleSuggestions.length, 5);
  assert.equal(result.data.recommendedTitle, '1');
});

test('generateReleaseContent maps API error envelope into ApiRequestError', async () => {
  const mockFetch = async () => ({
    ok: false,
    status: 429,
    json: async () => ({
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests.',
        retryable: true,
      },
    }),
  });

  await assert.rejects(
    () => generateReleaseContent(SAMPLE_BRIEF, { fetchImpl: mockFetch }),
    (err) => {
      assert.ok(err instanceof ApiRequestError);
      assert.equal(err.code, 'RATE_LIMITED');
      assert.equal(err.retryable, true);
      assert.equal(err.status, 429);
      return true;
    }
  );
});

test('generateReleaseContent maps network failures into retryable NETWORK_ERROR', async () => {
  const failingFetch = async () => {
    throw new TypeError('Failed to fetch');
  };

  await assert.rejects(
    () => generateReleaseContent(SAMPLE_BRIEF, { fetchImpl: failingFetch }),
    (err) => {
      assert.ok(err instanceof ApiRequestError);
      assert.equal(err.code, 'NETWORK_ERROR');
      assert.equal(err.retryable, true);
      return true;
    }
  );
});

test('generateThumbnailImage sends brief + variationSeed to /api/generate-thumbnail', async () => {
  let seenUrl = '';
  let seenBody = null;
  const mockFetch = async (url, init) => {
    seenUrl = url;
    seenBody = JSON.parse(init.body);
    return {
      ok: true,
      status: 200,
      json: async () => ({
        data: {
          mimeType: 'image/png',
          imageBase64: 'AQID',
          dataUrl: 'data:image/png;base64,AQID',
        },
        meta: { model: 'gemini-3.1-flash-lite-image' },
      }),
    };
  };

  const result = await generateThumbnailImage(SAMPLE_BRIEF, {
    selectedTitle: 'The Last Projectionist (Official Teaser)',
    variationSeed: 'seed-123',
    fetchImpl: mockFetch,
  });

  assert.equal(seenUrl, '/api/generate-thumbnail');
  assert.equal(seenBody.variationSeed, 'seed-123');
  assert.equal(result.data.dataUrl, 'data:image/png;base64,AQID');
});
