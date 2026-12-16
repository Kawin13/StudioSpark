import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  TITLE_HARD_LIMIT,
  validateReleaseBrief,
} from '../../shared/releaseContract.js';
import { generateReleaseContent } from '../services/releaseApi.js';
import {
  clearFieldErrorOnEdit,
  INITIAL_BRIEF_FORM,
  isBriefFormDirty,
  toBriefFormState,
  updateBriefFormField,
} from '../utils/briefWorkflow.js';
import {
  buildSafeFilename,
  downloadTextFile,
  formatReleaseMarkdown,
  formatReleasePlainText,
} from '../utils/exportPackage.js';
import {
  addHashtagToResult,
  getEditedSectionsSummary,
  getSelectedTitle,
  mergeRegeneratedSection,
  removeHashtagFromResult,
  resolveRecommendedTitleIndex,
  updateDescriptionText,
  updateTitleOption,
} from '../utils/resultWorkspace.js';
import {
  loadHistoryState,
  MAX_SAVED_SESSIONS,
  saveHistoryState,
} from '../utils/storage.js';

const SECTION_SUCCESS_MESSAGES = {
  all: 'YouTube content package generated and saved.',
  titles: 'Fresh YouTube title options generated.',
  description: 'YouTube description regenerated.',
  hashtags: 'Hashtag collection regenerated.',
};

const SAMPLE_BRIEFS = {
  music: {
    releaseType: 'music',
    title: 'Neon Harbor',
    genre: 'Electronic / Synthwave',
    customGenre: '',
    mood: 'Nocturnal, driving, warm analog',
    targetAudience: 'Late-night electronic and synthwave listeners',
    creator: 'Sora Vale',
    releaseContext: 'Lead single visualizer premiere',
    language: 'English',
    creativeDirection: 'Understated 1980s tape warmth without retro clichés.',
    keywords: 'analog synth, midnight drive, synthwave, visualizer',
    callToAction: 'Stream the full single across all platforms',
  },
  film: {
    releaseType: 'film',
    title: 'Glass Harbor',
    genre: 'Narrative Short',
    customGenre: '',
    mood: 'Atmospheric, suspenseful, intimate',
    targetAudience: 'Independent cinema and festival short-film viewers',
    creator: 'Mira Solis',
    releaseContext: 'Official festival teaser release',
    language: 'English',
    creativeDirection: '35mm coastal framing, quiet tension without spoilers.',
    keywords: 'short film, indie drama, 35mm, festival trailer',
    callToAction: 'Watch the teaser and subscribe for the full premiere',
  },
};

function createSessionId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `ss_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function getInitialWorkspaceState() {
  const loaded = loadHistoryState();
  const activeSession = loaded.activeSessionId
    ? loaded.sessions.find((item) => item.id === loaded.activeSessionId) || null
    : null;

  const restoredDraft =
    !activeSession && loaded.draftBrief
      ? toBriefFormState(loaded.draftBrief)
      : null;

  return {
    sessions: loaded.sessions,
    activeSessionId: activeSession ? activeSession.id : null,
    nextSheetNumber: loaded.nextSheetNumber || 1,
    storageWarning: loaded.warning,
    initialBrief: activeSession
      ? toBriefFormState(activeSession.brief)
      : restoredDraft && isBriefFormDirty(restoredDraft)
        ? restoredDraft
        : INITIAL_BRIEF_FORM,
    initialResult: activeSession ? activeSession.editedContent : null,
    initialBaselineResult: activeSession ? activeSession.generatedContent : null,
    initialSelectedIndex: activeSession ? activeSession.selectedTitleIndex : 0,
    initialStatus: activeSession ? 'success' : 'idle',
  };
}

export function useStudioShell() {
  const [bootState] = useState(getInitialWorkspaceState);

  const [sessions, setSessions] = useState(bootState.sessions);
  const [activeSessionId, setActiveSessionId] = useState(bootState.activeSessionId);
  const [storageWarning, setStorageWarning] = useState(bootState.storageWarning);

  const [brief, setBrief] = useState(bootState.initialBrief);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState(bootState.initialStatus);
  const [regeneratingTarget, setRegeneratingTarget] = useState(null);
  const [generatedResult, setGeneratedResult] = useState(bootState.initialResult);
  const [selectedTitleIndex, setSelectedTitleIndex] = useState(
    bootState.initialSelectedIndex
  );
  const [lastValidatedBrief, setLastValidatedBrief] = useState(() =>
    bootState.activeSessionId
      ? validateReleaseBrief(bootState.initialBrief).brief
      : null
  );
  const [error, setError] = useState(null);
  const [lastFailedTarget, setLastFailedTarget] = useState('all');
  const [pendingRegeneration, setPendingRegeneration] = useState(null);
  const [isSampleBrief, setIsSampleBrief] = useState(false);
  const [mobileTab, setMobileTab] = useState(() =>
    bootState.initialResult ? 'results' : 'brief'
  );
  const [isMobileHistoryOpen, setIsMobileHistoryOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const submittingRef = useRef(false);
  const requestSeqRef = useRef(0);
  const abortControllerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const persistTimerRef = useRef(null);
  const pendingPersistRef = useRef(null);
  const nextSheetNumberRef = useRef(bootState.nextSheetNumber);
  const baselineResultRef = useRef(bootState.initialBaselineResult);
  const undoSnapshotRef = useRef(null);

  const sessionsRef = useRef(sessions);
  const activeSessionIdRef = useRef(activeSessionId);
  const briefRef = useRef(brief);
  const generatedResultRef = useRef(generatedResult);
  const selectedTitleIndexRef = useRef(selectedTitleIndex);
  const isSampleBriefRef = useRef(isSampleBrief);

  sessionsRef.current = sessions;
  activeSessionIdRef.current = activeSessionId;
  briefRef.current = brief;
  generatedResultRef.current = generatedResult;
  selectedTitleIndexRef.current = selectedTitleIndex;
  isSampleBriefRef.current = isSampleBrief;

  const isDirty = useMemo(() => isBriefFormDirty(brief), [brief]);
  const isSubmitting = status === 'loading' || regeneratingTarget !== null;
  const recommendedTitleIndex = resolveRecommendedTitleIndex(
    generatedResult,
    baselineResultRef.current
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    undoSnapshotRef.current = null;
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message, tone = 'info', action = null) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (!action) {
        undoSnapshotRef.current = null;
      }
      const durationMs = action ? 8000 : 3400;
      setToast({
        id: Date.now(),
        message,
        tone,
        ...(action ? { actionLabel: action.label, onAction: action.onClick } : {}),
      });
      toastTimerRef.current = window.setTimeout(() => {
        undoSnapshotRef.current = null;
        setToast(null);
        toastTimerRef.current = null;
      }, durationMs);
    },
    []
  );

  const persistHistory = useCallback((nextSessions, nextActiveId, nextDraftBrief = null) => {
    if (persistTimerRef.current) {
      window.clearTimeout(persistTimerRef.current);
      persistTimerRef.current = null;
    }
    pendingPersistRef.current = null;

    const saveOutcome = saveHistoryState({
      sessions: nextSessions,
      activeSessionId: nextActiveId,
      draftBrief: nextDraftBrief,
      nextSheetNumber: nextSheetNumberRef.current,
    });
    if (saveOutcome.warning) {
      setStorageWarning(saveOutcome.warning);
    }
    return saveOutcome;
  }, []);

  const schedulePersistHistory = useCallback(
    (nextSessions, nextActiveId, nextDraftBrief = null) => {
      pendingPersistRef.current = {
        sessions: nextSessions,
        activeSessionId: nextActiveId,
        draftBrief: nextDraftBrief,
      };
      if (persistTimerRef.current) {
        window.clearTimeout(persistTimerRef.current);
      }
      persistTimerRef.current = window.setTimeout(() => {
        const pending = pendingPersistRef.current;
        persistTimerRef.current = null;
        pendingPersistRef.current = null;
        if (pending) {
          persistHistory(pending.sessions, pending.activeSessionId, pending.draftBrief);
        }
      }, 250);
    },
    [persistHistory]
  );

  useEffect(() => {
    const flushPending = () => {
      const pending = pendingPersistRef.current;
      if (pending) {
        persistHistory(pending.sessions, pending.activeSessionId, pending.draftBrief);
      }
    };

    window.addEventListener('pagehide', flushPending);
    window.addEventListener('beforeunload', flushPending);

    return () => {
      window.removeEventListener('pagehide', flushPending);
      window.removeEventListener('beforeunload', flushPending);
      flushPending();
      abortControllerRef.current?.abort();
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [persistHistory]);

  const syncActiveSessionEdits = useCallback(
    (nextEditedContent, nextSelectedIndex, { debounce = false } = {}) => {
      const currentActiveId = activeSessionIdRef.current;
      if (!currentActiveId || !nextEditedContent) {
        return;
      }

      const nowIso = new Date().toISOString();
      const nextSessions = sessionsRef.current.map((session) =>
        session.id === currentActiveId
          ? {
              ...session,
              updatedAt: nowIso,
              editedContent: nextEditedContent,
              selectedTitleIndex: nextSelectedIndex,
            }
          : session
      );

      setSessions(nextSessions);
      if (debounce) {
        schedulePersistHistory(nextSessions, currentActiveId);
      } else {
        persistHistory(nextSessions, currentActiveId);
      }
    },
    [persistHistory, schedulePersistHistory]
  );

  const runGeneration = useCallback(
    async (validatedBrief, formSnapshot, section = 'all') => {
      if (submittingRef.current) {
        return { started: false, duplicateBlocked: true };
      }

      abortControllerRef.current?.abort();
      const requestId = ++requestSeqRef.current;
      const controller = new AbortController();
      abortControllerRef.current = controller;
      submittingRef.current = true;

      const existing = generatedResultRef.current;
      const currentActive = activeSessionIdRef.current
        ? sessionsRef.current.find((s) => s.id === activeSessionIdRef.current) || null
        : null;

      const briefMatchesActive =
        currentActive &&
        JSON.stringify(validateReleaseBrief(currentActive.brief).brief) ===
          JSON.stringify(validatedBrief);

      const createNewSession = section === 'all' && (!currentActive || !briefMatchesActive);

      setLastValidatedBrief(validatedBrief);
      setError(null);
      setPendingRegeneration(null);
      undoSnapshotRef.current = null;
      setRegeneratingTarget(section);
      if (!existing) {
        setStatus('loading');
      }
      setMobileTab('results');

      const hints =
        existing && !createNewSession && section !== 'all'
          ? {
              preferredTitle:
                existing.titleSuggestions?.[selectedTitleIndexRef.current] ||
                existing.recommendedTitle,
              ...(section === 'titles' ? { avoidTitles: existing.titleSuggestions } : {}),
            }
          : null;

      try {
        const response = await generateReleaseContent(validatedBrief, {
          section,
          hints,
          signal: controller.signal,
        });

        if (controller.signal.aborted || requestId !== requestSeqRef.current) {
          return { started: true, aborted: true };
        }

        const merged = mergeRegeneratedSection(
          createNewSession ? null : generatedResultRef.current,
          section,
          response.data,
          selectedTitleIndexRef.current
        );

        const nowIso = new Date().toISOString();
        let nextSessions;
        let nextActiveId;

        if (createNewSession || !currentActive) {
          const assignedSheetNumber = nextSheetNumberRef.current;
          nextSheetNumberRef.current += 1;
          const newSession = {
            id: createSessionId(),
            sheetNumber: assignedSheetNumber,
            createdAt: nowIso,
            updatedAt: nowIso,
            brief: toBriefFormState(formSnapshot),
            generatedContent: merged.result,
            editedContent: merged.result,
            selectedTitleIndex: merged.selectedTitleIndex,
          };
          nextSessions = [newSession, ...sessionsRef.current].slice(0, MAX_SAVED_SESSIONS);
          nextActiveId = newSession.id;
          baselineResultRef.current = merged.result;
        } else {
          const nextGeneratedContent = mergeRegeneratedSection(
            currentActive.generatedContent,
            section,
            response.data,
            currentActive.selectedTitleIndex
          ).result;

          nextSessions = sessionsRef.current.map((session) =>
            session.id === currentActive.id
              ? {
                  ...session,
                  updatedAt: nowIso,
                  brief: toBriefFormState(formSnapshot),
                  generatedContent: nextGeneratedContent,
                  editedContent: merged.result,
                  selectedTitleIndex: merged.selectedTitleIndex,
                }
              : session
          );
          nextActiveId = currentActive.id;
          baselineResultRef.current = nextGeneratedContent;
        }

        setSessions(nextSessions);
        sessionsRef.current = nextSessions;
        setActiveSessionId(nextActiveId);
        activeSessionIdRef.current = nextActiveId;
        setIsSampleBrief(false);
        isSampleBriefRef.current = false;
        setGeneratedResult(merged.result);
        generatedResultRef.current = merged.result;
        setSelectedTitleIndex(merged.selectedTitleIndex);
        selectedTitleIndexRef.current = merged.selectedTitleIndex;
        setStatus('success');
        setError(null);
        persistHistory(nextSessions, nextActiveId);
        showToast(SECTION_SUCCESS_MESSAGES[section] || SECTION_SUCCESS_MESSAGES.all, 'success');

        return { started: true, data: merged.result };
      } catch (err) {
        if (requestId !== requestSeqRef.current) {
          return { started: true, aborted: true };
        }

        if (err?.name === 'AbortError' || controller.signal.aborted) {
          setStatus(generatedResultRef.current ? 'success' : 'idle');
          showToast('Generation cancelled.', 'info');
          return { started: true, aborted: true };
        }

        if (err?.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }

        const nextError = {
          code: err?.code || 'AI_UPSTREAM_ERROR',
          title: err?.title || 'Generation Failed',
          message:
            err?.message ||
            'Unable to generate YouTube content. Your existing content is preserved—please try again.',
          retryable: Boolean(err?.retryable ?? true),
        };

        setLastFailedTarget(section);
        setError(nextError);
        setStatus(generatedResultRef.current ? 'success' : 'error');
        showToast(nextError.message, 'error');
        return { started: true, error: nextError };
      } finally {
        if (requestId === requestSeqRef.current) {
          if (abortControllerRef.current === controller) {
            abortControllerRef.current = null;
          }
          submittingRef.current = false;
          setRegeneratingTarget(null);
        }
      }
    },
    [persistHistory, showToast]
  );

  const updateField = useCallback(
    (field, value) => {
      if (field === 'releaseType' && isSampleBriefRef.current) {
        const key = value === 'film' ? 'film' : 'music';
        const swappedSample = { ...SAMPLE_BRIEFS[key] };
        briefRef.current = swappedSample;
        setBrief(swappedSample);
        isSampleBriefRef.current = true;
        setIsSampleBrief(true);
        setFieldErrors({});
        if (!activeSessionIdRef.current && !generatedResultRef.current) {
          schedulePersistHistory(sessionsRef.current, null, swappedSample);
        }
        return;
      }

      const nextBrief = updateBriefFormField(briefRef.current, field, value);
      briefRef.current = nextBrief;
      setBrief(nextBrief);
      isSampleBriefRef.current = false;
      setIsSampleBrief(false);
      setFieldErrors((prev) => clearFieldErrorOnEdit(prev, field));

      if (!activeSessionIdRef.current && !generatedResultRef.current) {
        const draftToSave = isBriefFormDirty(nextBrief) ? nextBrief : null;
        schedulePersistHistory(sessionsRef.current, null, draftToSave);
      }
    },
    [schedulePersistHistory]
  );

  const cancelGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const resetBrief = useCallback(() => {
    requestSeqRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    submittingRef.current = false;

    const hadContent =
      isBriefFormDirty(briefRef.current) ||
      generatedResultRef.current !== null ||
      activeSessionIdRef.current !== null ||
      error !== null ||
      Object.keys(fieldErrors).length > 0;

    briefRef.current = INITIAL_BRIEF_FORM;
    setBrief(INITIAL_BRIEF_FORM);
    isSampleBriefRef.current = false;
    setIsSampleBrief(false);
    setFieldErrors({});
    generatedResultRef.current = null;
    setGeneratedResult(null);
    baselineResultRef.current = null;
    selectedTitleIndexRef.current = 0;
    setSelectedTitleIndex(0);
    activeSessionIdRef.current = null;
    setActiveSessionId(null);
    setLastValidatedBrief(null);
    setError(null);
    setPendingRegeneration(null);
    setRegeneratingTarget(null);
    setStatus('idle');
    setMobileTab('brief');
    persistHistory(sessionsRef.current, null);

    if (hadContent) {
      showToast('Started a new release brief.', 'info');
    }
  }, [error, fieldErrors, persistHistory, showToast]);

  const loadSampleBrief = useCallback(
    (targetType = briefRef.current.releaseType) => {
      if (submittingRef.current) {
        return;
      }
      const key = targetType === 'film' ? 'film' : 'music';
      const sample = { ...SAMPLE_BRIEFS[key] };
      briefRef.current = sample;
      setBrief(sample);
      setFieldErrors({});
      setError(null);
      isSampleBriefRef.current = true;
      setIsSampleBrief(true);
      if (!activeSessionIdRef.current && !generatedResultRef.current) {
        schedulePersistHistory(sessionsRef.current, null, sample);
      }
      showToast(
        `Sample ${key === 'film' ? 'Film' : 'Music'} brief loaded — edit any field before generating.`,
        'info'
      );
    },
    [schedulePersistHistory, showToast]
  );

  const submitBrief = useCallback(
    (section = 'all') => {
      if (submittingRef.current) {
        return { valid: false, duplicateBlocked: true };
      }

      const validation = validateReleaseBrief(brief);
      if (!validation.valid) {
        setFieldErrors(validation.fieldErrors);
        showToast('Please fix the highlighted fields before generating.', 'error');
        return { valid: false, fieldErrors: validation.fieldErrors };
      }

      setFieldErrors({});
      void runGeneration(validation.brief, brief, section);
      return { valid: true, brief: validation.brief };
    },
    [brief, runGeneration, showToast]
  );

  const regenerateSection = useCallback(
    (section) => {
      if (submittingRef.current) {
        return;
      }
      const validation = validateReleaseBrief(brief);
      if (validation.valid) {
        setFieldErrors({});
        void runGeneration(validation.brief, brief, section);
        return;
      }
      if (lastValidatedBrief) {
        void runGeneration(lastValidatedBrief, brief, section);
        return;
      }
      setFieldErrors(validation.fieldErrors);
      showToast('Please fix the highlighted fields before regenerating.', 'error');
    },
    [brief, lastValidatedBrief, runGeneration, showToast]
  );

  const retryGeneration = useCallback(() => {
    regenerateSection(lastFailedTarget || 'all');
  }, [lastFailedTarget, regenerateSection]);

  const requestRegeneration = useCallback(
    (section = 'all') => {
      if (submittingRef.current) {
        return { requested: false, duplicateBlocked: true, valid: false };
      }

      if (section === 'all') {
        const validation = validateReleaseBrief(briefRef.current);
        if (!validation.valid) {
          setFieldErrors(validation.fieldErrors);
          showToast('Please fix the highlighted fields before generating.', 'error');
          return { requested: false, valid: false, fieldErrors: validation.fieldErrors };
        }

        const currentActive = activeSessionIdRef.current
          ? sessionsRef.current.find((s) => s.id === activeSessionIdRef.current) || null
          : null;
        const briefMatchesActive =
          !currentActive ||
          JSON.stringify(validateReleaseBrief(currentActive.brief).brief) ===
            JSON.stringify(validation.brief);

        if (!briefMatchesActive) {
          setFieldErrors({});
          void runGeneration(validation.brief, briefRef.current, 'all');
          return { requested: true, needsConfirmation: false, valid: true };
        }
      }

      const current = generatedResultRef.current;
      const baseline = baselineResultRef.current;
      if (current && baseline) {
        const summary = getEditedSectionsSummary(baseline, current);
        const targetHasEdits =
          section === 'all' ? summary.hasAnyEdits : Boolean(summary[section]);

        if (targetHasEdits) {
          const scopeTitles = {
            all: 'Regenerate entire release sheet?',
            titles: 'Regenerate five title strategies?',
            description: 'Regenerate YouTube description?',
            hashtags: 'Regenerate hashtags?',
          };
          const affectedEdits =
            section === 'all'
              ? summary.editedLabels
              : [
                  section === 'titles'
                    ? 'title suggestions'
                    : section === 'description'
                      ? 'YouTube description'
                      : 'hashtags',
                ];

          const allSections = [
            { key: 'titles', label: 'title suggestions' },
            { key: 'description', label: 'YouTube description' },
            { key: 'hashtags', label: 'hashtags' },
          ];
          const preserved =
            section === 'all'
              ? []
              : allSections.filter((s) => s.key !== section).map((s) => s.label);

          setPendingRegeneration({
            section,
            title: scopeTitles[section] || 'Confirm regeneration',
            affectedEdits,
            preservesNote:
              preserved.length > 0
                ? `Your ${preserved.join(' and ')} will be preserved.`
                : 'Your existing content will remain untouched if generation fails.',
          });
          return { requested: true, needsConfirmation: true, valid: true };
        }
      }

      if (section === 'all') {
        const result = submitBrief('all');
        return { requested: true, needsConfirmation: false, valid: result?.valid };
      }
      regenerateSection(section);
      return { requested: true, needsConfirmation: false, valid: true };
    },
    [regenerateSection, runGeneration, showToast, submitBrief]
  );

  const confirmPendingRegeneration = useCallback(() => {
    const pending = pendingRegeneration;
    if (!pending) {
      return;
    }
    setPendingRegeneration(null);
    if (pending.section === 'all') {
      submitBrief('all');
    } else {
      regenerateSection(pending.section);
    }
  }, [pendingRegeneration, regenerateSection, submitBrief]);

  const cancelPendingRegeneration = useCallback(() => {
    setPendingRegeneration(null);
  }, []);

  const dismissError = useCallback(() => {
    setError(null);
  }, []);

  const selectPreferredTitle = useCallback(
    (index) => {
      setSelectedTitleIndex(index);
      syncActiveSessionEdits(generatedResultRef.current, index);
    },
    [syncActiveSessionEdits]
  );

  const editTitle = useCallback(
    (index, value) => {
      const next = updateTitleOption(generatedResultRef.current, index, value);
      setGeneratedResult(next);
      syncActiveSessionEdits(next, selectedTitleIndexRef.current, { debounce: true });
    },
    [syncActiveSessionEdits]
  );

  const editDescription = useCallback(
    (value) => {
      const next = updateDescriptionText(generatedResultRef.current, value);
      setGeneratedResult(next);
      syncActiveSessionEdits(next, selectedTitleIndexRef.current, { debounce: true });
    },
    [syncActiveSessionEdits]
  );

  const addHashtag = useCallback(
    (rawTag) => {
      const current = generatedResultRef.current;
      if (!current) {
        return { added: false };
      }
      const outcome = addHashtagToResult(current, rawTag);
      if (!outcome.added) {
        if (outcome.reason === 'duplicate') {
          showToast(`${outcome.tag} is already in your hashtags.`, 'info');
        } else if (outcome.reason === 'limit_reached') {
          showToast('Maximum of 15 hashtags reached.', 'warning');
        }
        return outcome;
      }
      setGeneratedResult(outcome.result);
      syncActiveSessionEdits(outcome.result, selectedTitleIndexRef.current);
      showToast(`Added ${outcome.tag}`, 'success');
      return outcome;
    },
    [showToast, syncActiveSessionEdits]
  );

  const removeHashtag = useCallback(
    (tagToRemove) => {
      const next = removeHashtagFromResult(generatedResultRef.current, tagToRemove);
      setGeneratedResult(next);
      syncActiveSessionEdits(next, selectedTitleIndexRef.current);
    },
    [syncActiveSessionEdits]
  );

  const openSession = useCallback(
    (sessionId) => {
      if (submittingRef.current) {
        showToast('Wait for active generation to finish or cancel first.', 'info');
        return;
      }

      const found = sessionsRef.current.find((item) => item.id === sessionId);
      if (!found) {
        return;
      }

      const restoredBrief = toBriefFormState(found.brief);
      briefRef.current = restoredBrief;
      setBrief(restoredBrief);
      isSampleBriefRef.current = false;
      setIsSampleBrief(false);
      setFieldErrors({});
      generatedResultRef.current = found.editedContent;
      setGeneratedResult(found.editedContent);
      baselineResultRef.current = found.generatedContent;
      selectedTitleIndexRef.current = found.selectedTitleIndex;
      setSelectedTitleIndex(found.selectedTitleIndex);
      activeSessionIdRef.current = found.id;
      setActiveSessionId(found.id);
      setLastValidatedBrief(validateReleaseBrief(restoredBrief).brief);
      setError(null);
      setPendingRegeneration(null);
      setStatus('success');
      setMobileTab('results');
      setIsMobileHistoryOpen(false);
      persistHistory(sessionsRef.current, found.id);
    },
    [persistHistory, showToast]
  );

  const undoLastDeletion = useCallback(() => {
    const snap = undoSnapshotRef.current;
    if (!snap) {
      return;
    }
    undoSnapshotRef.current = null;
    nextSheetNumberRef.current = snap.nextSheetNumber;
    setSessions(snap.sessions);
    setActiveSessionId(snap.activeSessionId);
    setBrief(snap.brief);
    setGeneratedResult(snap.generatedResult);
    baselineResultRef.current = snap.baselineResult;
    setSelectedTitleIndex(snap.selectedTitleIndex);
    setLastValidatedBrief(
      snap.lastValidatedBrief ??
        (snap.activeSessionId ? validateReleaseBrief(snap.brief).brief : null)
    );
    setStatus(snap.status);
    setIsSampleBrief(snap.isSampleBrief);
    setError(null);
    setPendingRegeneration(null);
    persistHistory(
      snap.sessions,
      snap.activeSessionId,
      !snap.activeSessionId && isBriefFormDirty(snap.brief) ? snap.brief : null
    );
    showToast('Restored deleted release archive.', 'success');
  }, [persistHistory, showToast]);

  const deleteSession = useCallback(
    (sessionId) => {
      const target = sessionsRef.current.find((item) => item.id === sessionId);
      if (!target) {
        return;
      }

      undoSnapshotRef.current = {
        sessions: sessionsRef.current,
        activeSessionId: activeSessionIdRef.current,
        brief: briefRef.current,
        generatedResult: generatedResultRef.current,
        baselineResult: baselineResultRef.current,
        selectedTitleIndex: selectedTitleIndexRef.current,
        lastValidatedBrief,
        nextSheetNumber: nextSheetNumberRef.current,
        status: generatedResultRef.current ? 'success' : 'idle',
        isSampleBrief: false,
      };

      const nextSessions = sessionsRef.current.filter((item) => item.id !== sessionId);
      const deletingActive = activeSessionIdRef.current === sessionId;
      const nextActiveId = deletingActive ? null : activeSessionIdRef.current;

      setSessions(nextSessions);
      if (deletingActive) {
        setActiveSessionId(null);
        setGeneratedResult(null);
        baselineResultRef.current = null;
        setSelectedTitleIndex(0);
        setLastValidatedBrief(null);
        setError(null);
        setPendingRegeneration(null);
        setStatus('idle');
      }

      const hasActiveResultAfterDelete =
        !deletingActive && Boolean(generatedResultRef.current);
      const preservedDraft =
        !nextActiveId && !hasActiveResultAfterDelete && isBriefFormDirty(briefRef.current)
          ? briefRef.current
          : null;

      persistHistory(nextSessions, nextActiveId, preservedDraft);
      showToast(`Deleted "${target.brief.title}".`, 'info', {
        label: 'Undo',
        onClick: undoLastDeletion,
      });
    },
    [lastValidatedBrief, persistHistory, showToast, undoLastDeletion]
  );

  const clearAllSessions = useCallback(() => {
    const count = sessionsRef.current.length;
    if (count === 0) {
      return;
    }

    undoSnapshotRef.current = {
      sessions: sessionsRef.current,
      activeSessionId: activeSessionIdRef.current,
      brief: briefRef.current,
      generatedResult: generatedResultRef.current,
      baselineResult: baselineResultRef.current,
      selectedTitleIndex: selectedTitleIndexRef.current,
      lastValidatedBrief,
      nextSheetNumber: nextSheetNumberRef.current,
      status: generatedResultRef.current ? 'success' : 'idle',
      isSampleBrief: false,
    };

    nextSheetNumberRef.current = 1;
    setSessions([]);
    setActiveSessionId(null);
    setGeneratedResult(null);
    baselineResultRef.current = null;
    setSelectedTitleIndex(0);
    setLastValidatedBrief(null);
    setError(null);
    setPendingRegeneration(null);
    setStatus('idle');
    persistHistory(
      [],
      null,
      isBriefFormDirty(briefRef.current) ? briefRef.current : null
    );
    showToast(`Cleared ${count} saved ${count === 1 ? 'release' : 'releases'}.`, 'info', {
      label: 'Undo',
      onClick: undoLastDeletion,
    });
  }, [lastValidatedBrief, persistHistory, showToast, undoLastDeletion]);

  const exportPackage = useCallback(
    (format = 'md') => {
      const currentResult = generatedResultRef.current;
      if (!currentResult) {
        return;
      }

      const selectedTitle = getSelectedTitle(
        currentResult,
        selectedTitleIndexRef.current
      );
      if (!selectedTitle) {
        showToast(
          'Enter an export title or select another option before exporting.',
          'error'
        );
        return;
      }
      if (selectedTitle.length > TITLE_HARD_LIMIT) {
        showToast(
          `Export title exceeds YouTube's ${TITLE_HARD_LIMIT}-character limit (${selectedTitle.length}/${TITLE_HARD_LIMIT}). Shorten it before exporting.`,
          'error'
        );
        return;
      }

      const activeSession = activeSessionIdRef.current
        ? sessionsRef.current.find((s) => s.id === activeSessionIdRef.current)
        : null;
      const timestamp = activeSession?.updatedAt || new Date().toISOString();
      const filename = buildSafeFilename(briefRef.current.title, format);

      const content =
        format === 'txt'
          ? formatReleasePlainText({
              brief: briefRef.current,
              result: currentResult,
              selectedTitleIndex: selectedTitleIndexRef.current,
              timestamp,
            })
          : formatReleaseMarkdown({
              brief: briefRef.current,
              result: currentResult,
              selectedTitleIndex: selectedTitleIndexRef.current,
              timestamp,
            });

      downloadTextFile({
        filename,
        content,
        mimeType:
          format === 'txt'
            ? 'text/plain;charset=utf-8'
            : 'text/markdown;charset=utf-8',
      });
      showToast(`Exported ${filename}`, 'success');
    },
    [showToast]
  );

  const notifyCopied = useCallback(
    (label) => {
      showToast(`${label} copied to clipboard.`, 'success');
    },
    [showToast]
  );

  const notifyCopyError = useCallback(
    (message) => {
      showToast(
        message || 'Clipboard unavailable — copy manually with Ctrl+C.',
        'error'
      );
    },
    [showToast]
  );

  return {
    brief,
    fieldErrors,
    status,
    regeneratingTarget,
    pendingRegeneration,
    generatedResult,
    selectedTitleIndex,
    recommendedTitleIndex,
    error,
    isDirty,
    isSampleBrief,
    isSubmitting,
    sessions,
    activeSessionId,
    historyCount: sessions.length,
    storageWarning,
    mobileTab,
    isMobileHistoryOpen,
    toast,
    updateField,
    loadSampleBrief,
    resetBrief,
    submitBrief,
    regenerateSection,
    requestRegeneration,
    confirmPendingRegeneration,
    cancelPendingRegeneration,
    retryGeneration,
    cancelGeneration,
    dismissError,
    dismissStorageWarning: useCallback(() => setStorageWarning(null), []),
    selectPreferredTitle,
    editTitle,
    editDescription,
    addHashtag,
    removeHashtag,
    openSession,
    deleteSession,
    clearAllSessions,
    exportPackage,
    notifyCopied,
    notifyCopyError,
    setMobileTab,
    openMobileHistory: useCallback(() => setIsMobileHistoryOpen(true), []),
    closeMobileHistory: useCallback(() => setIsMobileHistoryOpen(false), []),
    dismissToast,
  };
}
