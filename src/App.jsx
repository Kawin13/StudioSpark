import { useCallback, useEffect, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader.jsx';
import {
  CompactBriefColumn,
  LiveBriefSummary,
} from './components/BriefSummaryPanel.jsx';
import { EmptyResultsState } from './components/EmptyResultsState.jsx';
import { ErrorState } from './components/ErrorState.jsx';
import { HistoryDrawer } from './components/HistoryDrawer.jsx';
import { ReleaseBriefPanel } from './components/ReleaseBriefPanel.jsx';
import { ResultWorkspace } from './components/ResultWorkspace.jsx';
import { SegmentedControl } from './components/ui/SegmentedControl.jsx';
import { ToastNotice } from './components/ui/ToastNotice.jsx';
import { BodyText, DisplayHeading, Eyebrow } from './components/ui/Typography.jsx';
import { useStudioShell } from './hooks/useStudioShell.js';
import { formatFullResultPackage, getSelectedTitle } from './utils/resultWorkspace.js';

export default function App() {
  const {
    brief,
    fieldErrors,
    status,
    regeneratingTarget,
    generatedResult,
    selectedTitleIndex,
    error,
    isDirty,
    isSubmitting,
    sessions,
    activeSessionId,
    historyCount,
    storageWarning,
    mobileTab,
    isMobileHistoryOpen,
    toast,
    updateField,
    resetBrief,
    submitBrief,
    regenerateSection,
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

  useEffect(() => {
    if (status === 'loading' || !generatedResult) {
      setIsEditingBrief(false);
    }
  }, [status, generatedResult]);

  const activeSelectedTitle = generatedResult
    ? getSelectedTitle(generatedResult, selectedTitleIndex)
    : '';
  const canExportSelectedTitle = activeSelectedTitle.length > 0;

  const handleHeaderCopyAll = useCallback(async () => {
    if (!generatedResult || !canExportSelectedTitle) {
      notifyCopyError(
        'Enter a preferred title or select another option before copying all.'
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
    generatedResult,
    notifyCopied,
    notifyCopyError,
    selectedTitleIndex,
  ]);

  const handleNewRelease = useCallback(() => {
    setIsEditingBrief(false);
    resetBrief();
  }, [resetBrief]);

  const handleOpenSession = useCallback(
    (sessionId) => {
      setIsEditingBrief(false);
      openSession(sessionId);
    },
    [openSession]
  );

  const handleSubmitBrief = useCallback(() => {
    const result = submitBrief('all');
    if (result?.valid) {
      setIsEditingBrief(false);
    }
    return result;
  }, [submitBrief]);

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
            onChange={setMobileTab}
          />
        </nav>
      ) : null}

      <main className="flex-1">
        {!showResultsStage ? (
          /* STAGE 1 — RELEASE BRIEF COMPOSER (centered max-w-[1040px]) */
          <div className="studio-stage-enter mx-auto w-full max-w-[1040px] px-4 py-7 sm:px-8 sm:py-12">
            <header className="mb-8 max-w-[660px] sm:mb-10">
              <Eyebrow tone="muted">CREATIVE BRIEF / NEW RELEASE</Eyebrow>
              <DisplayHeading className="mt-2.5">
                Create your next release.
              </DisplayHeading>
              <BodyText className="mt-3 text-[15px] leading-[1.6] sm:text-[16px]">
                Every release has a story. Let&apos;s shape yours into YouTube-ready content.
              </BodyText>
            </header>

            {status === 'error' && error && !generatedResult ? (
              <div className="mb-7">
                <ErrorState
                  title={error.title || 'Generation Failed'}
                  message={error.message}
                  retryable={Boolean(error.retryable)}
                  onRetry={retryGeneration}
                  onDismiss={dismissError}
                />
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-12">
              <div className="min-w-0">
                <ReleaseBriefPanel
                  brief={brief}
                  fieldErrors={fieldErrors}
                  isDirty={isDirty}
                  isSubmitting={isSubmitting}
                  hasGeneratedResult={Boolean(generatedResult)}
                  onFieldChange={updateField}
                  onReset={handleNewRelease}
                  onSubmit={handleSubmitBrief}
                  onBackToResults={
                    generatedResult ? () => setIsEditingBrief(false) : null
                  }
                />
              </div>

              <div className="hidden lg:sticky lg:top-[88px] lg:flex lg:flex-col lg:gap-6">
                <LiveBriefSummary brief={brief} />
                <EmptyResultsState />
              </div>
            </div>
          </div>
        ) : (
          /* STAGE 2 — GENERATED RELEASE MANUSCRIPT (wider max-w-[1220px]) */
          <div className="studio-stage-enter mx-auto w-full max-w-[1220px] px-4 py-6 sm:px-8 sm:py-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[336px_minmax(0,1fr)] lg:items-start lg:gap-10 xl:gap-12">
              {/* Desktop Compact Brief Column */}
              <div className="hidden lg:sticky lg:top-[88px] lg:block">
                <CompactBriefColumn
                  brief={brief}
                  isBusy={isSubmitting}
                  onEditBrief={() => setIsEditingBrief(true)}
                  onRegenerateAll={() => submitBrief('all')}
                />
              </div>

              {/* Mobile Brief Tab Panel */}
              {generatedResult && mobileTab === 'brief' ? (
                <div className="studio-stage-enter lg:hidden">
                  <ReleaseBriefPanel
                    brief={brief}
                    fieldErrors={fieldErrors}
                    isDirty={isDirty}
                    isSubmitting={isSubmitting}
                    hasGeneratedResult
                    onFieldChange={updateField}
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
                  releaseTitle={brief.title}
                  releaseType={brief.releaseType}
                  generatedResult={generatedResult}
                  selectedTitleIndex={selectedTitleIndex}
                  regeneratingTarget={regeneratingTarget}
                  error={error}
                  onCancel={cancelGeneration}
                  onRetry={retryGeneration}
                  onDismissError={dismissError}
                  onRegenerateAll={() => submitBrief('all')}
                  onRegenerateSection={regenerateSection}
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
        onClose={closeMobileHistory}
        returnFocusRef={historyTriggerRef}
      />

      <ToastNotice toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
