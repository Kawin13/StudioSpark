import { GoogleGenAI } from '@google/genai';
import { sanitizeText, validateReleaseBrief } from '../shared/releaseContract.js';
import {
  createRateLimiter,
  getClientKey,
  isTransientRetryableError,
  mapProviderError,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS,
  readJsonBody,
  resolveTimeoutMs,
  sanitizeApiKey,
  sendError,
  sendJson,
} from './_lib/apiUtils.js';

const DEFAULT_IMAGE_MODEL = 'gemini-3.1-flash-lite-image';

const COMPOSITION_VARIATIONS = [
  'wide atmospheric establishing shot with strong foreground depth and moody ambient lighting',
  'intimate cinematic close-up with natural film grain, shallow depth of field, and expressive shadows',
  'editorial architectural or environmental composition framed with balanced negative space and dramatic contrast',
  'dramatic twilight or nocturnal scene illuminated by realistic practical light sources and subtle reflections',
];

export function resolveImageModelName(rawModel) {
  const cleaned = typeof rawModel === 'string' ? rawModel.trim() : '';
  return cleaned || DEFAULT_IMAGE_MODEL;
}

function getFallbackImageModel(currentModel) {
  if (currentModel === 'gemini-3.1-flash-lite-image') {
    return 'gemini-2.5-flash-image';
  }
  if (currentModel === 'gemini-2.5-flash-image') {
    return 'gemini-3.1-flash-lite-image';
  }
  return DEFAULT_IMAGE_MODEL;
}

export function buildThumbnailPrompt(brief, selectedTitle = '', variationSeed = '') {
  const isMusic = brief.releaseType === 'music';
  const cleanTitle = sanitizeText(selectedTitle).slice(0, 120) || brief.title;
  const seedText = sanitizeText(variationSeed).slice(0, 64) || String(Date.now());
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  const framingCue = COMPOSITION_VARIATIONS[hash % COMPOSITION_VARIATIONS.length];

  const contextLines = [
    `Create an original, photorealistic 16:9 YouTube thumbnail photograph or cinematic production still for a ${
      isMusic ? 'music release' : 'film / video release'
    }.`,
    `Project title: "${brief.title}" (YouTube headline context: "${cleanTitle}").`,
    `Genre / category: ${brief.genre}.`,
    `Mood & tone: ${brief.mood}.`,
    `Target audience: ${brief.targetAudience}.`,
    brief.releaseContext ? `Release context: ${brief.releaseContext}.` : '',
    brief.creativeDirection ? `Visual direction: ${brief.creativeDirection}.` : '',
    brief.keywords?.length > 0 ? `Visual motifs: ${brief.keywords.join(', ')}.` : '',
    `Photography approach: ${framingCue}.`,
    `Variation token: ${seedText} (create a fresh, distinct visual scene rather than repeating prior compositions).`,
    'STRICT REQUIREMENTS: Realistic photography or cinematography only—no cartoon clipart, no UI chrome, no watermarks, no overlaid text, titles, or logos.',
  ].filter(Boolean);

  return contextLines.join('\n');
}

export function createGenerateThumbnailHandler({
  aiClient = null,
  apiKey = process.env.GEMINI_API_KEY,
  model = process.env.GEMINI_IMAGE_MODEL,
  timeoutMs = process.env.GEMINI_TIMEOUT_MS,
  rateLimit = { windowMs: RATE_LIMIT_WINDOW_MS, maxRequests: RATE_LIMIT_MAX_REQUESTS },
} = {}) {
  const checkRateLimit = createRateLimiter(rateLimit);
  const effectiveTimeoutMs = resolveTimeoutMs(timeoutMs);

  return async function handler(req, res) {
    if (req.method !== 'POST') {
      sendError(
        res,
        405,
        {
          code: 'METHOD_NOT_ALLOWED',
          message: 'Method not allowed. Use POST.',
          retryable: false,
        },
        { Allow: 'POST' }
      );
      return;
    }

    const contentType = String(req.headers?.['content-type'] || '').toLowerCase();
    if (contentType && !contentType.includes('application/json')) {
      sendError(res, 415, {
        code: 'UNSUPPORTED_MEDIA_TYPE',
        message: 'Content-Type must be application/json.',
        retryable: false,
      });
      return;
    }

    const limitResult = checkRateLimit(getClientKey(req));
    if (!limitResult.allowed) {
      sendError(
        res,
        429,
        {
          code: 'RATE_LIMITED',
          message: 'Too many thumbnail requests. Please wait a moment and try again.',
          retryable: true,
        },
        { 'Retry-After': String(limitResult.retryAfterSec) }
      );
      return;
    }

    const parsedBody = await readJsonBody(req);
    if (parsedBody.errorStatus === 413) {
      sendError(res, 413, {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload exceeds the 16 KB limit.',
        retryable: false,
      });
      return;
    }

    if (parsedBody.errorStatus) {
      sendError(res, 400, {
        code: 'VALIDATION_ERROR',
        message: 'Request body must be valid JSON.',
        retryable: false,
      });
      return;
    }

    const bodyData = parsedBody.data && typeof parsedBody.data === 'object' ? parsedBody.data : {};
    const briefInput =
      bodyData.brief && typeof bodyData.brief === 'object' ? bodyData.brief : bodyData;
    const validation = validateReleaseBrief(briefInput);
    if (!validation.valid) {
      sendError(res, 400, {
        code: 'VALIDATION_ERROR',
        message: 'Please correct the invalid release brief fields.',
        fieldErrors: validation.fieldErrors,
        retryable: false,
      });
      return;
    }

    const effectiveKey = sanitizeApiKey(apiKey);
    if (!aiClient && !effectiveKey) {
      sendError(res, 500, {
        code: 'SERVER_MISCONFIGURED',
        message: 'AI thumbnail generation is not configured on the server.',
        retryable: false,
      });
      return;
    }

    const client = aiClient || new GoogleGenAI({ apiKey: effectiveKey });
    const resolvedModel = resolveImageModelName(model);
    const prompt = buildThumbnailPrompt(
      validation.brief,
      bodyData.selectedTitle,
      bodyData.variationSeed
    );
    const startedAt = Date.now();

    let response;
    let activeModel = resolvedModel;
    try {
      try {
        response = await client.models.generateContent({
          model: activeModel,
          contents: prompt,
          config: {
            imageConfig: { aspectRatio: '16:9' },
            abortSignal: AbortSignal.timeout(effectiveTimeoutMs),
          },
        });
      } catch (firstError) {
        const elapsedMs = Date.now() - startedAt;
        const remainingMs = effectiveTimeoutMs - elapsedMs - 300;
        if (!isTransientRetryableError(firstError) || remainingMs < 2500) {
          throw firstError;
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
        activeModel = getFallbackImageModel(resolvedModel);
        response = await client.models.generateContent({
          model: activeModel,
          contents: prompt,
          config: {
            imageConfig: { aspectRatio: '16:9' },
            abortSignal: AbortSignal.timeout(
              Math.max(2000, effectiveTimeoutMs - (Date.now() - startedAt))
            ),
          },
        });
      }
    } catch (error) {
      const mapped = mapProviderError(error, {
        rateLimitMessage:
          'Gemini image generation quota exceeded for the configured API key. Enable billing or image quota in Google AI Studio, or upload custom artwork directly.',
      });
      console.error(
        JSON.stringify({
          event: 'gemini_thumbnail_error',
          code: mapped.code,
          status: typeof error?.status === 'number' ? error.status : null,
          model: activeModel,
        })
      );
      sendError(res, mapped.statusCode, mapped);
      return;
    }

    const finishReason = response?.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP') {
      sendError(res, 502, {
        code: 'AI_INCOMPLETE_RESPONSE',
        message:
          finishReason === 'SAFETY'
            ? 'The AI blocked this artwork request due to safety policies. Adjust your brief and try again.'
            : 'The AI returned an incomplete image response. Please try again.',
        retryable: true,
      });
      return;
    }

    const parts = response?.candidates?.[0]?.content?.parts;
    const imagePart = Array.isArray(parts)
      ? parts.find((part) => part?.inlineData?.data && String(part.inlineData.mimeType || '').startsWith('image/'))
      : null;

    if (!imagePart) {
      sendError(res, 502, {
        code: 'AI_MALFORMED_RESPONSE',
        message: 'The AI did not return a valid image. Please try again or upload artwork directly.',
        retryable: true,
      });
      return;
    }

    const mimeType = String(imagePart.inlineData.mimeType);
    const imageBase64 = String(imagePart.inlineData.data).trim();

    sendJson(res, 200, {
      data: {
        mimeType,
        imageBase64,
        dataUrl: `data:${mimeType};base64,${imageBase64}`,
      },
      meta: {
        model: activeModel,
        generatedAt: new Date().toISOString(),
      },
    });
  };
}

export default function handler(req, res) {
  return createGenerateThumbnailHandler({
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_IMAGE_MODEL,
    timeoutMs: process.env.GEMINI_TIMEOUT_MS,
  })(req, res);
}
