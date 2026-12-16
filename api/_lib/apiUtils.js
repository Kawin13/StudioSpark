export const MAX_BODY_BYTES = 16 * 1024;
export const DEFAULT_TIMEOUT_MS = 18000;
export const MAX_SERVERLESS_TIMEOUT_MS = 23000;
export const RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const RATE_LIMIT_MAX_REQUESTS = 15;

export function resolveTimeoutMs(rawTimeout) {
  const numeric = Number(rawTimeout);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return DEFAULT_TIMEOUT_MS;
  }
  return Math.min(Math.max(1000, Math.floor(numeric)), MAX_SERVERLESS_TIMEOUT_MS);
}

export function sanitizeApiKey(rawKey) {
  if (typeof rawKey !== 'string') {
    return '';
  }
  return rawKey.trim().replace(/^["']|["']$/g, '').trim();
}

const cachedClients = new Map();

export function getCachedGenAiClient(ClientCtor, apiKey) {
  const existing = cachedClients.get(apiKey);
  if (existing) {
    return existing;
  }
  const instance = new ClientCtor({ apiKey });
  cachedClients.set(apiKey, instance);
  return instance;
}

export function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  res.end(JSON.stringify(payload));
}

export function sendError(
  res,
  statusCode,
  { code, message, fieldErrors, retryable = false },
  headers = {}
) {
  const errorBody = {
    code,
    message,
    retryable,
  };
  if (fieldErrors && Object.keys(fieldErrors).length > 0) {
    errorBody.fieldErrors = fieldErrors;
  }
  sendJson(res, statusCode, { error: errorBody }, headers);
}

export function getClientKey(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function createRateLimiter({ windowMs, maxRequests }) {
  const buckets = new Map();

  return (clientKey) => {
    const now = Date.now();
    const cutoff = now - windowMs;
    const recent = (buckets.get(clientKey) || []).filter((ts) => ts > cutoff);

    if (recent.length >= maxRequests) {
      const oldest = recent[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      buckets.set(clientKey, recent);
      return { allowed: false, retryAfterSec };
    }

    recent.push(now);
    buckets.set(clientKey, recent);

    if (buckets.size > 500) {
      for (const [key, timestamps] of buckets.entries()) {
        if (timestamps.every((ts) => ts <= cutoff)) {
          buckets.delete(key);
        }
      }
    }

    return { allowed: true, retryAfterSec: 0 };
  };
}

export async function readJsonBody(req) {
  if (req.body !== undefined) {
    if (Buffer.isBuffer(req.body)) {
      if (req.body.length > MAX_BODY_BYTES) {
        return { errorStatus: 413, errorCode: 'PAYLOAD_TOO_LARGE' };
      }
      try {
        return { data: JSON.parse(req.body.toString('utf8')) };
      } catch {
        return { errorStatus: 400, errorCode: 'INVALID_JSON' };
      }
    }

    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
        return { errorStatus: 413, errorCode: 'PAYLOAD_TOO_LARGE' };
      }
      try {
        return { data: JSON.parse(req.body) };
      } catch {
        return { errorStatus: 400, errorCode: 'INVALID_JSON' };
      }
    }

    if (req.body && typeof req.body === 'object') {
      const serializedSize = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
      if (serializedSize > MAX_BODY_BYTES) {
        return { errorStatus: 413, errorCode: 'PAYLOAD_TOO_LARGE' };
      }
      return { data: req.body };
    }

    return { errorStatus: 400, errorCode: 'INVALID_JSON' };
  }

  return new Promise((resolve) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        resolve({ errorStatus: 413, errorCode: 'PAYLOAD_TOO_LARGE' });
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({ errorStatus: 400, errorCode: 'INVALID_JSON' });
        return;
      }
      try {
        resolve({ data: JSON.parse(raw) });
      } catch {
        resolve({ errorStatus: 400, errorCode: 'INVALID_JSON' });
      }
    });

    req.on('error', () => {
      if (settled) return;
      settled = true;
      resolve({ errorStatus: 400, errorCode: 'INVALID_JSON' });
    });
  });
}

export function isTransientRetryableError(error) {
  const status = typeof error?.status === 'number' ? error.status : 0;
  const name = error?.name || '';
  if (name === 'AbortError' || name === 'TimeoutError') {
    return false;
  }
  return status === 503 || status === 500 || status === 502;
}

export function mapProviderError(error, { rateLimitMessage } = {}) {
  const status = typeof error?.status === 'number' ? error.status : 0;
  const name = error?.name || '';

  if (name === 'AbortError' || name === 'TimeoutError' || status === 504) {
    return {
      statusCode: 504,
      code: 'AI_TIMEOUT',
      message: 'The AI service took too long to respond. Please try again.',
      retryable: true,
    };
  }

  if (status === 429) {
    return {
      statusCode: 429,
      code: 'RATE_LIMITED',
      message: rateLimitMessage || 'AI rate limit reached. Wait a moment and try again.',
      retryable: true,
    };
  }

  if (
    status === 401 ||
    status === 403 ||
    (status === 400 && /api[_ ]?key/i.test(String(error?.message || '')))
  ) {
    return {
      statusCode: 502,
      code: 'AI_AUTH_ERROR',
      message: 'AI provider rejected the server credentials. Check server configuration.',
      retryable: false,
    };
  }

  if (status === 404) {
    return {
      statusCode: 502,
      code: 'AI_MODEL_UNAVAILABLE',
      message: 'Configured Gemini model is unavailable. Check server configuration.',
      retryable: false,
    };
  }

  if (status === 503 || status >= 500) {
    return {
      statusCode: 502,
      code: 'AI_UPSTREAM_ERROR',
      message:
        'The AI service is temporarily experiencing high demand. Please try again shortly.',
      retryable: true,
    };
  }

  return {
    statusCode: 502,
    code: 'AI_UPSTREAM_ERROR',
    message: 'Unable to generate content from the AI provider. Please try again.',
    retryable: true,
  };
}
