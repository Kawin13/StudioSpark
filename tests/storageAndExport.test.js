import test from 'node:test';
import assert from 'node:assert/strict';
import { toBriefFormState } from '../src/utils/briefWorkflow.js';
import { formatSessionTimestamp } from '../src/utils/dateFormat.js';
import {
  buildSafeFilename,
  formatReleaseMarkdown,
  formatReleasePlainText,
} from '../src/utils/exportPackage.js';
import {
  formatSheetNumber,
  isValidSessionRecord,
  loadHistoryState,
  saveHistoryState,
  STORAGE_KEY,
  STORAGE_VERSION,
} from '../src/utils/storage.js';

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => {
      store.set(k, String(v));
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };
}

const VALID_SESSION = {
  id: 'session-1',
  createdAt: '2026-12-15T10:00:00.000Z',
  updatedAt: '2026-12-15T10:05:00.000Z',
  brief: {
    releaseType: 'music',
    title: 'Midnight Signal',
    genre: 'Electronic / Synthwave',
    customGenre: '',
    mood: 'Nocturnal, driving',
    targetAudience: 'Late-night electronic listeners',
    creator: 'Kaelen Vance',
    releaseContext: '',
    language: 'English',
    creativeDirection: '',
    keywords: 'analog synth, night drive',
    callToAction: '',
  },
  generatedContent: {
    titleSuggestions: ['T1', 'T2', 'T3', 'T4', 'T5'],
    recommendedTitle: 'T1',
    recommendationReason: 'Clear genre hook.',
    creativeDirectionSummary: 'Atmospheric synthwave framing.',
    description: 'Original AI description.',
    hashtags: ['#Synthwave', '#MidnightSignal', '#NightDrive'],
  },
  editedContent: {
    titleSuggestions: ['T1', 'T2 Edited', 'T3', 'T4', 'T5'],
    recommendedTitle: 'T1',
    recommendationReason: 'Clear genre hook.',
    creativeDirectionSummary: 'Atmospheric synthwave framing.',
    description: 'User edited description.',
    hashtags: ['#Synthwave', '#MidnightSignal', '#CustomTag'],
  },
  selectedTitleIndex: 1,
};

test('loadHistoryState handles unavailable storage, invalid JSON, and version mismatch gracefully', () => {
  const unavailable = loadHistoryState(null);
  assert.deepEqual(unavailable.sessions, []);
  assert.ok(unavailable.warning);

  const badJsonStorage = createMemoryStorage({ [STORAGE_KEY]: '{broken json' });
  const corrupted = loadHistoryState(badJsonStorage);
  assert.deepEqual(corrupted.sessions, []);
  assert.ok(corrupted.warning.includes('corrupted'));
  assert.equal(badJsonStorage.getItem(STORAGE_KEY), null);

  const wrongVersionStorage = createMemoryStorage({
    [STORAGE_KEY]: JSON.stringify({ version: 99, sessions: [VALID_SESSION] }),
  });
  const wrongVersion = loadHistoryState(wrongVersionStorage);
  assert.deepEqual(wrongVersion.sessions, []);
  assert.ok(wrongVersion.warning.includes('incompatible'));
});

test('loadHistoryState rescues valid sessions when individual entries are corrupted', () => {
  const storage = createMemoryStorage({
    [STORAGE_KEY]: JSON.stringify({
      version: STORAGE_VERSION,
      activeSessionId: 'session-1',
      sessions: [VALID_SESSION, { id: 'broken', brief: {} }],
    }),
  });

  const loaded = loadHistoryState(storage);
  assert.equal(loaded.sessions.length, 1);
  assert.equal(loaded.sessions[0].id, 'session-1');
  assert.equal(loaded.activeSessionId, 'session-1');
  assert.ok(loaded.warning.includes('Skipped 1 corrupted'));
  assert.equal(isValidSessionRecord(VALID_SESSION), true);
  assert.equal(isValidSessionRecord({ id: 'bad' }), false);
});

test('saveHistoryState trims oldest sessions on QuotaExceededError', () => {
  const session2 = { ...VALID_SESSION, id: 'session-2' };
  let attempts = 0;
  const quotaStorage = {
    getItem: () => null,
    setItem: (_k, value) => {
      attempts += 1;
      const parsed = JSON.parse(value);
      if (parsed.sessions.length > 1) {
        const err = new Error('Quota exceeded');
        err.name = 'QuotaExceededError';
        throw err;
      }
    },
  };

  const outcome = saveHistoryState(
    { sessions: [VALID_SESSION, session2], activeSessionId: 'session-1' },
    quotaStorage
  );

  assert.equal(attempts, 2);
  assert.equal(outcome.ok, true);
  assert.equal(outcome.trimmedCount, 1);
  assert.ok(outcome.warning.includes('Removed 1 oldest'));
});

test('buildSafeFilename sanitizes unsafe characters and falls back cleanly', () => {
  assert.equal(
    buildSafeFilename('Midnight: Signal / Vol. 2? *Live*', 'md'),
    'midnight-signal-vol-2-live-youtube-package.md'
  );
  assert.equal(
    buildSafeFilename('!!!', 'txt'),
    'studiospark-release-youtube-package.txt'
  );
});

test('formatReleaseMarkdown and formatReleasePlainText include selected title, description, and hashtags', () => {
  const md = formatReleaseMarkdown({
    brief: VALID_SESSION.brief,
    result: VALID_SESSION.editedContent,
    selectedTitleIndex: VALID_SESSION.selectedTitleIndex,
    timestamp: VALID_SESSION.updatedAt,
  });

  assert.ok(md.includes('# Midnight Signal'));
  assert.ok(md.includes('## Selected YouTube Title\n\nT2 Edited'));
  assert.ok(md.includes('User edited description.'));
  assert.ok(md.includes('#Synthwave #MidnightSignal #CustomTag'));

  const txt = formatReleasePlainText({
    brief: VALID_SESSION.brief,
    result: VALID_SESSION.editedContent,
    selectedTitleIndex: VALID_SESSION.selectedTitleIndex,
    timestamp: VALID_SESSION.updatedAt,
  });

  assert.ok(txt.includes('SELECTED TITLE\nT2 Edited'));
  assert.ok(txt.includes('YOUTUBE DESCRIPTION\nUser edited description.'));
  assert.ok(txt.includes('HASHTAGS\n#Synthwave #MidnightSignal #CustomTag'));
});

test('formatSessionTimestamp formats recent and older timestamps cleanly', () => {
  const now = Date.parse('2026-12-15T12:00:00.000Z');
  assert.equal(formatSessionTimestamp('2026-12-15T11:59:30.000Z', now), 'Just now');
  assert.equal(formatSessionTimestamp('2026-12-15T11:45:00.000Z', now), '15m ago');
  assert.equal(formatSessionTimestamp('2026-12-15T09:00:00.000Z', now), '3h ago');
  assert.ok(formatSessionTimestamp('2026-12-13T09:00:00.000Z', now).includes('Dec'));
});

test('toBriefFormState restores custom genres and keyword arrays cleanly', () => {
  const restored = toBriefFormState({
    releaseType: 'film',
    title: 'Glass Harbor',
    genre: 'Experimental Noir',
    mood: 'Moody',
    targetAudience: 'Festival audiences',
    keywords: ['35mm', 'noir'],
    creator: null,
  });

  assert.equal(restored.genre, '__custom__');
  assert.equal(restored.customGenre, 'Experimental Noir');
  assert.equal(restored.keywords, '35mm, noir');
  assert.equal(restored.creator, '');
});

test('saveHistoryState and loadHistoryState persist unsaved draftBrief only when no session is active', () => {
  const storage = createMemoryStorage();
  const draft = {
    releaseType: 'film',
    title: 'Draft Film Title',
    genre: 'Thriller / Noir',
    customGenre: '',
    mood: 'Tense',
    targetAudience: 'Thriller fans',
    creator: '',
    releaseContext: '',
    language: '',
    creativeDirection: '',
    keywords: '',
    callToAction: '',
  };

  saveHistoryState({ sessions: [], activeSessionId: null, draftBrief: draft }, storage);
  const loaded = loadHistoryState(storage);
  assert.deepEqual(loaded.draftBrief, draft);

  saveHistoryState(
    { sessions: [VALID_SESSION], activeSessionId: VALID_SESSION.id, draftBrief: draft },
    storage
  );
  const loadedWithActive = loadHistoryState(storage);
  assert.equal(loadedWithActive.activeSessionId, VALID_SESSION.id);
  assert.equal(loadedWithActive.draftBrief, null);
});

test('export formatters do not silently substitute recommendedTitle when selected title is empty', () => {
  const emptied = {
    ...VALID_SESSION.editedContent,
    titleSuggestions: ['T1', '', 'T3', 'T4', 'T5'],
  };
  const md = formatReleaseMarkdown({
    brief: VALID_SESSION.brief,
    result: emptied,
    selectedTitleIndex: 1,
  });
  assert.equal(md.includes('## Selected YouTube Title\n\nT1'), false);

  const txt = formatReleasePlainText({
    brief: VALID_SESSION.brief,
    result: emptied,
    selectedTitleIndex: 1,
  });
  assert.equal(txt.includes('SELECTED TITLE\nT1'), false);
});


test('formatSheetNumber and monotonic nextSheetNumber persist across session deletion', () => {
  assert.equal(formatSheetNumber(1), 'Release Sheet No. 001');
  assert.equal(formatSheetNumber(12), 'Release Sheet No. 012');

  const storage = createMemoryStorage();
  saveHistoryState(
    {
      sessions: [{ ...VALID_SESSION, sheetNumber: 2 }],
      activeSessionId: VALID_SESSION.id,
      draftBrief: null,
      nextSheetNumber: 3,
    },
    storage
  );

  saveHistoryState(
    {
      sessions: [],
      activeSessionId: null,
      draftBrief: null,
      nextSheetNumber: 3,
    },
    storage
  );

  const reloaded = loadHistoryState(storage);
  assert.equal(reloaded.sessions.length, 0);
  assert.equal(reloaded.nextSheetNumber, 3);
});
