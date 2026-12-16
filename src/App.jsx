import { useCallback, useEffect, useRef, useState } from 'react';
import { TITLE_HARD_LIMIT } from '../shared/releaseContract.js';
import { AppHeader } from './components/AppHeader.jsx';
import {
  CompactBriefColumn,
  LiveBriefSummary,
} from './components/BriefSummaryPanel.jsx';
import { EmptyResultsState } from './components/EmptyResultsState.jsx';
import { ErrorState } from './components/ErrorState.jsx';
import { HistoryDrawer } from './components/HistoryDrawer.jsx';
import { RegenerationConfirmDialog } from './components/RegenerationConfirmDialog.jsx';
import { ReleaseBriefPanel } from './components/ReleaseBriefPanel.jsx';
import { ResultWorkspace } from './components/ResultWorkspace.jsx';
import { SegmentedControl } from './components/ui/SegmentedControl.jsx';
import { ToastNotice } from './components/ui/ToastNotice.jsx';
import { BodyText, DisplayHeading, Eyebrow } from './components/ui/Typography.jsx';
import { useStudioShell } from './hooks/useStudioShell.js';
import { toBriefFormState } from './utils/briefWorkflow.js';
import { formatFullResultPackage, getSelectedTitle } from './utils/resultWorkspace.js';

export default function App() {
  const {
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
    historyCount,
    storageWarning,
    mobileTab,
    isMobileHistoryOpen,
    toast,
    updateField,
    loadSampleBrief,
    resetBrief,
    submitBrief,
    requestRegeneration,
    confirmPendingRegeneration,
    cancelPendingRegeneration,
    retryGeneration,
    cancelGeneration,
    dismissError,
    dismissStorageWarning,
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
    openMobileHistory,
    closeMobileHistory,
    dismissToast,
  } = useStudioShell();

  const [isEditingBrief, setIsEditingBrief] = useState(false);
  const historyTriggerRef = useRef(null);
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (status === 'loading' || regeneratingTarget === 'all' || !generatedResult) {
      setIsEditingBrief(false);
    }
  }, [status, regeneratingTarget, generatedResult]);

  const activeSession = sessions.find((item) => item.id === activeSessionId) || null;
  const activeSheetNumber = activeSession?.sheetNumber ?? null;
  const displayedBrief = activeSession ? toBriefFormState(activeSession.brief) : brief;

  const activeSelectedTitle = generatedResult
    ? getSelectedTitle(generatedResult, selectedTitleIndex)
    : '';
  const canExportSelectedTitle =
    activeSelectedTitle.length > 0 && activeSelectedTitle.length <= TITLE_HARD_LIMIT;
  const exportBlockedReason =
    activeSelectedTitle.length === 0
      ? 'Enter an export title or select another option before exporting.'
      : activeSelectedTitle.length > TITLE_HARD_LIMIT
        ? `Export title exceeds YouTube's ${TITLE_HARD_LIMIT}-character limit (${activeSelectedTitle.length}/${TITLE_HARD_LIMIT}).`
        : '';

  const handleHeaderCopyAll = useCallback(async () => {
    if (!generatedResult || !canExportSelectedTitle) {
      notifyCopyError(
        exportBlockedReason ||
          'Enter an export title or select another option before copying all.'
      );
      return;
    }
    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(
        formatFullResultPackage(generatedResult, selectedTitleIndex)
      );
      notifyCopied('Complete YouTube package');
    } catch {
      notifyCopyError('Clipboard unavailable — copy manually with Ctrl+C.');
    }
  }, [
    canExportSelectedTitle,
    exportBlockedReason,
    generatedResult,
    notifyCopied,
    notifyCopyError,
    selectedTitleIndex,
  ]);

  const handleNewRelease = useCallback(() => {
    setIsEditingBrief(false);
    resetBrief();
  }, [resetBrief]);

  const handleNavigateHome = useCallback(() => {
    closeMobileHistory();
    if (isSubmitting) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (generatedResult || isEditingBrief) {
      setIsEditingBrief(false);
      resetBrief();
    } else {
      dismissError();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [
    closeMobileHistory,
    dismissError,
    generatedResult,
    isEditingBrief,
    isSubmitting,
    resetBrief,
  ]);

  const handleCreateFirstRelease = useCallback(() => {
    setIsEditingBrief(false);
    resetBrief();
    closeMobileHistory();
    window.requestAnimationFrame(() => {
      titleInputRef.current?.focus();
    });
  }, [closeMobileHistory, resetBrief]);

  const handleOpenSession = useCallback(
    (sessionId) => {
      setIsEditingBrief(false);
      openSession(sessionId);
    },
    [openSession]
  );

  const handleSubmitBrief = useCallback(() => {
    const result = generatedResult ? requestRegeneration('all') : submitBrief('all');
    if (result?.valid && !result?.needsConfirmation) {
      setIsEditingBrief(false);
    }
    return result;
  }, [generatedResult, requestRegeneration, submitBrief]);

  const mobileTabOptions = [
    { value: 'brief', label: 'Brief' },
    { value: 'results', label: 'Release Sheet', dot: Boolean(generatedResult) },
  ];

  // Stage 2: Generated Results (or Loading skeleton while generating)
  const showResultsStage =
    status === 'loading' || (Boolean(generatedResult) && !isEditingBrief);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <AppHeader
        historyCount={historyCount}
        hasGeneratedResult={Boolean(generatedResult)}
        canExportSelectedTitle={canExportSelectedTitle}
        exportBlockedReason={exportBlockedReason}
        onNavigateHome={handleNavigateHome}
        onOpenHistory={openMobileHistory}
        onNewBrief={handleNewRelease}
        onExportPackage={exportPackage}
        onCopyAll={handleHeaderCopyAll}
        historyTriggerRef={historyTriggerRef}
      />

      {generatedResult ? (
        <nav
          aria-label="Mobile workspace view"
          className="sticky top-[60px] z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 lg:hidden"
        >
          <SegmentedControl
            ariaLabel="Workspace view"
            options={mobileTabOptions}
            value={mobileTab}
            onChange={(nextTab) => {
              setMobileTab(nextTab);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          />
        </nav>
      ) : null}

      <main className="flex-1">
        {!showResultsStage ? (
          /* STAGE 1 — RELEASE BRIEF COMPOSER (consistent max-w-[1200px]) */
          <div className="studio-stage-enter mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-8 sm:py-8">
            <header className="mb-6 max-w-[680px] sm:mb-7">
              <Eyebrow tone="muted">CREATIVE BRIEF / NEW RELEASE</Eyebrow>
              <DisplayHeading className="mt-2">
                Create your next release.
              </DisplayHeading>
              <BodyText className="mt-2.5 text-[15px] leading-[1.6] sm:text-[16px]">
                Every release has a story. Let&apos;s shape yours into YouTube-ready content.
              </BodyText>
            </header>

            {status === 'error' && error && !generatedResult ? (
              <div className="mb-6">
                <ErrorState
                  code={error.code}
                  title={error.title || 'Generation Failed'}
                  message={error.message}
                  retryable={Boolean(error.retryable)}
                  onRetry={retryGeneration}
                  onDismiss={dismissError}
                />
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_350px] lg:items-start lg:gap-12">
              <div className="min-w-0">
                <ReleaseBriefPanel
                  brief={brief}
                  fieldErrors={fieldErrors}
                  isDirty={isDirty}
                  isSampleBrief={isSampleBrief}
                  isSubmitting={isSubmitting}
                  hasGeneratedResult={Boolean(generatedResult)}
                  titleInputRef={titleInputRef}
                  onFieldChange={updateField}
                  onLoadSampleBrief={loadSampleBrief}
                  onReset={handleNewRelease}
                  onSubmit={handleSubmitBrief}
                  onBackToResults={
                    generatedResult ? () => setIsEditingBrief(false) : null
                  }
                />
              </div>

              <div className="hidden lg:sticky lg:top-[84px] lg:flex lg:flex-col lg:gap-7 lg:pt-1">
                <EmptyResultsState />
                <LiveBriefSummary brief={brief} />
              </div>
            </div>
          </div>
        ) : (
          /* STAGE 2 — GENERATED RELEASE MANUSCRIPT (exact same max-w-[1200px] container) */
          <div className="studio-stage-enter mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-8 sm:py-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-10 xl:gap-12">
              {/* Sticky Desktop Compact Brief Column */}
              <div className="hidden lg:sticky lg:top-[84px] lg:block lg:max-h-[calc(100vh-108px)] lg:overflow-y-auto lg:pr-1">
                <CompactBriefColumn
                  brief={displayedBrief}
                  sheetNumber={activeSheetNumber}
                  isBusy={isSubmitting}
                  onEditBrief={() => setIsEditingBrief(true)}
                  onRegenerateAll={() => requestRegeneration('all')}
                />
              </div>

              {/* Mobile Brief Tab Panel */}
              {generatedResult && mobileTab === 'brief' ? (
                <div className="studio-stage-enter lg:hidden">
                  <ReleaseBriefPanel
                    brief={brief}
                    fieldErrors={fieldErrors}
                    isDirty={isDirty}
                    isSampleBrief={isSampleBrief}
                    isSubmitting={isSubmitting}
                    hasGeneratedResult
                    titleInputRef={titleInputRef}
                    onFieldChange={updateField}
                    onLoadSampleBrief={loadSampleBrief}
                    onReset={handleNewRelease}
                    onSubmit={handleSubmitBrief}
                    onBackToResults={() => setMobileTab('results')}
                  />
                </div>
              ) : null}

              {/* Main Generated Release Manuscript */}
              <div
                className={`min-w-0 ${
                  generatedResult && mobileTab === 'brief' ? 'hidden lg:block' : 'block'
                }`}
              >
                <ResultWorkspace
                  status={status}
                  sessionKey={activeSessionId || 'draft'}
                  sheetNumber={activeSheetNumber}
                  releaseTitle={displayedBrief.title}
                  releaseType={displayedBrief.releaseType}
                  creator={displayedBrief.creator}
                  genre={
                    displayedBrief.genre === '__custom__'
                      ? displayedBrief.customGenre
                      : displayedBrief.genre
                  }
                  generatedResult={generatedResult}
                  selectedTitleIndex={selectedTitleIndex}
                  recommendedTitleIndex={recommendedTitleIndex}
                  regeneratingTarget={regeneratingTarget}
                  error={error}
                  onCancel={cancelGeneration}
                  onRetry={retryGeneration}
                  onDismissError={dismissError}
                  onRegenerateAll={() => requestRegeneration('all')}
                  onRegenerateSection={requestRegeneration}
                  onSelectTitle={selectPreferredTitle}
                  onEditTitle={editTitle}
                  onEditDescription={editDescription}
                  onAddHashtag={addHashtag}
                  onRemoveHashtag={removeHashtag}
                  onExportPackage={exportPackage}
                  onNotifyCopied={notifyCopied}
                  onCopyError={notifyCopyError}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      <HistoryDrawer
        sessions={sessions}
        activeSessionId={activeSessionId}
        storageWarning={storageWarning}
        isOpen={isMobileHistoryOpen}
        onSelectSession={handleOpenSession}
        onDeleteSession={deleteSession}
        onClearAll={clearAllSessions}
        onDismissStorageWarning={dismissStorageWarning}
        onCreateFirstRelease={handleCreateFirstRelease}
        onClose={closeMobileHistory}
        returnFocusRef={historyTriggerRef}
      />

      <RegenerationConfirmDialog
        pending={pendingRegeneration}
        isBusy={isSubmitting}
        onConfirm={confirmPendingRegeneration}
        onCancel={cancelPendingRegeneration}
      />

      <ToastNotice toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
