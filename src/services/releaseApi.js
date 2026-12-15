const DEFAULT_CLIENT_TIMEOUT_MS = 20000;

export class ApiRequestError extends Error {
  constructor({ code, title, message, fieldErrors = null, retryable = false, status = 0 }) {
    super(message);
    this.name = 'ApiRequestError';
    this.code = code;
    this.title = title;
    this.fieldErrors = fieldErrors;
    this.retryable = retryable;
    this.status = status;
  }
}

function getTitleForCode(code, status) {
  switch (code) {
    case 'VALIDATION_ERROR':
      return 'Invalid Release Brief';
    case 'RATE_LIMITED':
      return 'Rate Limit Reached';
    case 'SERVER_MISCONFIGURED':
    case 'AI_AUTH_ERROR':
    case 'AI_MODEL_UNAVAILABLE':
      return 'Server Configuration Error';
    case 'AI_TIMEOUT':
      return 'Generation Timed Out';
    case 'NETWORK_ERROR':
      return 'Network Connection Issue';
    default:
      return status >= 500 ? 'AI Service Unavailable' : 'Generation Failed';
  }
}

function createCombinedSignal(externalSignal, timeoutMs) {
  const controller = new AbortController();
  let timedOut = false;

  const timer = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort(new DOMException('Request timed out', 'TimeoutError'));
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort(externalSignal?.reason);
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      globalThis.clearTimeout(timer);
      controller.abort(externalSignal.reason);
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      globalThis.clearTimeout(timer);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    },
  };
}

async function postApiJson(
  endpoint,
  requestPayload,
  { signal = null, timeoutMs = DEFAULT_CLIENT_TIMEOUT_MS, fetchImpl = globalThis.fetch } = {}
) {
  const combined = createCombinedSignal(signal, timeoutMs);

  try {
    let response;
    try {
      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestPayload),
        signal: combined.signal,
      });
    } catch (error) {
      if (error?.name === 'AbortError' && !combined.didTimeout()) {
        throw error;
      }

      if (combined.didTimeout() || error?.name === 'TimeoutError') {
        throw new ApiRequestError({
          code: 'AI_TIMEOUT',
          title: 'Generation Timed Out',
          message: 'The request took too long to finish. Your content is preserved—please retry.',
          retryable: true,
        });
      }

      const offline =
        typeof globalThis.navigator !== 'undefined' && globalThis.navigator.onLine === false;

      throw new ApiRequestError({
        code: 'NETWORK_ERROR',
        title: 'Network Connection Issue',
        message: offline
          ? 'You appear to be offline. Reconnect and try again.'
          : 'Could not reach the StudioSpark API. Check your connection and try again.',
        retryable: true,
      });
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      throw new ApiRequestError({
        code: 'AI_MALFORMED_RESPONSE',
        title: 'Unexpected Server Response',
        message: 'The server returned an unreadable response. Please try again.',
        retryable: response.status >= 500,
        status: response.status,
      });
    }

    if (!response.ok) {
      const apiError = payload?.error || {};
      const code = apiError.code || 'API_ERROR';
      throw new ApiRequestError({
        code,
        title: getTitleForCode(code, response.status),
        message:
          apiError.message ||
          'Unable to complete the AI request right now. Please try again.',
        fieldErrors: apiError.fieldErrors || null,
        retryable: Boolean(apiError.retryable ?? response.status >= 500),
        status: response.status,
      });
    }

    if (!payload?.data) {
      throw new ApiRequestError({
        code: 'AI_MALFORMED_RESPONSE',
        title: 'Incomplete Response',
        message: 'The server response did not contain generated content. Please try again.',
        retryable: true,
        status: response.status,
      });
    }

    return payload;
  } finally {
    combined.cleanup();
  }
}

export async function generateReleaseContent(
  brief,
  {
    section = 'all',
    hints = null,
    signal = null,
    timeoutMs = DEFAULT_CLIENT_TIMEOUT_MS,
    fetchImpl = globalThis.fetch,
  } = {}
) {
  const requestPayload =
    section === 'all' && !hints ? brief : { brief, section, ...(hints ? { hints } : {}) };

  return postApiJson('/api/generate', requestPayload, { signal, timeoutMs, fetchImpl });
}

export async function generateThumbnailImage(
  brief,
  {
    selectedTitle = '',
    variationSeed = '',
    signal = null,
    timeoutMs = DEFAULT_CLIENT_TIMEOUT_MS,
    fetchImpl = globalThis.fetch,
  } = {}
) {
  const payload = {
    brief,
    ...(selectedTitle ? { selectedTitle } : {}),
    ...(variationSeed ? { variationSeed } : {}),
  };

  return postApiJson('/api/generate-thumbnail', payload, { signal, timeoutMs, fetchImpl });
}
