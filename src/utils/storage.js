import {
  validateGeneratedContent,
  validateReleaseBrief,
} from '../../shared/releaseContract.js';

export const STORAGE_KEY = 'studiospark:history:v1';
export const STORAGE_VERSION = 1;
export const MAX_SAVED_SESSIONS = 25;

function getDefaultStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isValidIsoTimestamp(value) {
  if (typeof value !== 'string' || !value) {
    return false;
  }
  const time = Date.parse(value);
  return Number.isFinite(time);
}

function isValidEditableContent(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return false;
  }
  if (!Array.isArray(payload.titleSuggestions) || payload.titleSuggestions.length !== 5) {
    return false;
  }
  if (
    !payload.titleSuggestions.every((item) => typeof item === 'string') ||
    typeof payload.recommendedTitle !== 'string' ||
    typeof payload.recommendationReason !== 'string' ||
    typeof payload.creativeDirectionSummary !== 'string' ||
    typeof payload.description !== 'string' ||
    !Array.isArray(payload.hashtags) ||
    !payload.hashtags.every((tag) => typeof tag === 'string')
  ) {
    return false;
  }
  return true;
}

export function isValidSessionRecord(entry) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    return false;
  }
  if (typeof entry.id !== 'string' || !entry.id.trim()) {
    return false;
  }
  if (!isValidIsoTimestamp(entry.createdAt) || !isValidIsoTimestamp(entry.updatedAt)) {
    return false;
  }

  const briefCheck = validateReleaseBrief(entry.brief);
  if (!briefCheck.valid) {
    return false;
  }

  const genCheck = validateGeneratedContent(entry.generatedContent, 'all');
  if (!genCheck.valid) {
    return false;
  }

  if (!isValidEditableContent(entry.editedContent)) {
    return false;
  }

  if (
    typeof entry.selectedTitleIndex !== 'number' ||
    !Number.isInteger(entry.selectedTitleIndex) ||
    entry.selectedTitleIndex < 0 ||
    entry.selectedTitleIndex >= 5
  ) {
    return false;
  }

  return true;
}

const DRAFT_STRING_KEYS = [
  'releaseType',
  'title',
  'genre',
  'customGenre',
  'mood',
  'targetAudience',
  'creator',
  'releaseContext',
  'language',
  'creativeDirection',
  'keywords',
  'callToAction',
];

export function isValidDraftBrief(draft) {
  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) {
    return false;
  }
  if (draft.releaseType !== 'music' && draft.releaseType !== 'film') {
    return false;
  }
  return DRAFT_STRING_KEYS.every((key) => typeof draft[key] === 'string');
}

export function formatSheetNumber(sheetNumber) {
  const num = Number(sheetNumber);
  if (!Number.isInteger(num) || num <= 0) {
    return '';
  }
  return `Release Sheet No. ${String(num).padStart(3, '0')}`;
}

export function loadHistoryState(storage = getDefaultStorage()) {
  if (!storage) {
    return {
      sessions: [],
      activeSessionId: null,
      draftBrief: null,
      nextSheetNumber: 1,
      warning: 'Browser local storage is unavailable. History will only persist for this tab.',
    };
  }

  let raw = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return {
      sessions: [],
      activeSessionId: null,
      draftBrief: null,
      nextSheetNumber: 1,
      warning: 'Unable to read browser local storage. History will only persist for this tab.',
    };
  }

  if (!raw) {
    return {
      sessions: [],
      activeSessionId: null,
      draftBrief: null,
      nextSheetNumber: 1,
      warning: null,
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore cleanup error
    }
    return {
      sessions: [],
      activeSessionId: null,
      draftBrief: null,
      nextSheetNumber: 1,
      warning: 'Saved history data was corrupted and has been reset.',
    };
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    parsed.version !== STORAGE_VERSION ||
    !Array.isArray(parsed.sessions)
  ) {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore cleanup error
    }
    return {
      sessions: [],
      activeSessionId: null,
      draftBrief: null,
      nextSheetNumber: 1,
      warning: 'Saved history format was incompatible and has been reset.',
    };
  }

  const validSessions = parsed.sessions
    .filter(isValidSessionRecord)
    .slice(0, MAX_SAVED_SESSIONS);

  let maxAssigned = 0;
  for (const s of validSessions) {
    if (Number.isInteger(s.sheetNumber) && s.sheetNumber > maxAssigned) {
      maxAssigned = s.sheetNumber;
    }
  }
  const storedNext = Number.isInteger(parsed.nextSheetNumber) ? parsed.nextSheetNumber : 1;
  const nextSheetNumber = Math.max(storedNext, maxAssigned + 1, validSessions.length + 1);

  const droppedCount = parsed.sessions.length - validSessions.length;
  const activeExists = validSessions.some((s) => s.id === parsed.activeSessionId);
  const draftBrief = !activeExists && isValidDraftBrief(parsed.draftBrief)
    ? parsed.draftBrief
    : null;

  return {
    sessions: validSessions,
    activeSessionId: activeExists ? parsed.activeSessionId : null,
    draftBrief,
    nextSheetNumber,
    warning:
      droppedCount > 0
        ? `Skipped ${droppedCount} corrupted history ${droppedCount === 1 ? 'entry' : 'entries'}.`
        : null,
  };
}

export function saveHistoryState(
  { sessions = [], activeSessionId = null, draftBrief = null, nextSheetNumber = null },
  storage = getDefaultStorage()
) {
  if (!storage) {
    return {
      ok: false,
      trimmedCount: 0,
      warning: 'Browser local storage is unavailable. Changes are kept in memory only.',
    };
  }

  const bounded = sessions.slice(0, MAX_SAVED_SESSIONS);
  const validDraft = !activeSessionId && isValidDraftBrief(draftBrief) ? draftBrief : null;

  for (let trim = 0; trim <= bounded.length; trim += 1) {
    const candidateSessions = bounded.slice(0, bounded.length - trim);
    const candidateActiveId = candidateSessions.some((s) => s.id === activeSessionId)
      ? activeSessionId
      : null;

    const payload = JSON.stringify({
      version: STORAGE_VERSION,
      activeSessionId: candidateActiveId,
      sessions: candidateSessions,
      ...(Number.isInteger(nextSheetNumber) && nextSheetNumber > 0
        ? { nextSheetNumber }
        : {}),
      ...(validDraft ? { draftBrief: validDraft } : {}),
    });

    try {
      storage.setItem(STORAGE_KEY, payload);
      return {
        ok: true,
        trimmedCount: trim,
        warning:
          trim > 0
            ? `Storage limit reached. Removed ${trim} oldest saved ${trim === 1 ? 'session' : 'sessions'}.`
            : null,
      };
    } catch (error) {
      const isQuota =
        error?.name === 'QuotaExceededError' ||
        error?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        error?.code === 22;

      if (!isQuota || candidateSessions.length === 0) {
        return {
          ok: false,
          trimmedCount: 0,
          warning: 'Unable to persist history to browser storage. Keeping session in memory.',
        };
      }
    }
  }

  return {
    ok: false,
    trimmedCount: 0,
    warning: 'Unable to persist history to browser storage.',
  };
}
