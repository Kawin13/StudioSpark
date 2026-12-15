import { useRef } from 'react';
import { AppHeader } from './components/AppHeader.jsx';
import { HistorySidebar } from './components/HistorySidebar.jsx';
import { ReleaseBriefPanel } from './components/ReleaseBriefPanel.jsx';
import { ResultWorkspace } from './components/ResultWorkspace.jsx';
import { SegmentedControl } from './components/ui/SegmentedControl.jsx';
import { ToastNotice } from './components/ui/ToastNotice.jsx';
import { useStudioShell } from './hooks/useStudioShell.js';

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

  const historyTriggerRef = useRef(null);

  const mobileTabOptions = [
    { value: 'brief', label: 'Brief' },
    { value: 'results', label: 'Results', dot: Boolean(generatedResult) },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <HistorySidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        storageWarning={storageWarning}
        onNewBrief={resetBrief}
        onSelectSession={openSession}
        onDeleteSession={deleteSession}
        onClearAll={clearAllSessions}
        onDismissStorageWarning={dismissStorageWarning}
        isMobileOpen={isMobileHistoryOpen}
        onCloseMobile={closeMobileHistory}
        returnFocusRef={historyTriggerRef}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          historyCount={historyCount}
          releaseTitle={brief.title}
          releaseType={brief.releaseType}
          isSubmitting={isSubmitting}
          onOpenHistory={openMobileHistory}
          onNewBrief={resetBrief}
          historyTriggerRef={historyTriggerRef}
        />

        <nav
          aria-label="Mobile workspace view"
          className="sticky top-14 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 lg:hidden"
        >
          <SegmentedControl
            ariaLabel="Workspace view"
            options={mobileTabOptions}
            value={mobileTab}
            onChange={setMobileTab}
          />
        </nav>

        <main className="flex-1 min-w-0">
          <div className="mx-auto w-full max-w-[1380px] p-4 sm:p-6 lg:p-7 xl:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-7 xl:gap-8">
              <div
                className={`w-full lg:block lg:w-[368px] lg:shrink-0 xl:w-[388px] ${
                  mobileTab === 'brief' ? 'block' : 'hidden'
                }`}
              >
                <ReleaseBriefPanel
                  brief={brief}
                  fieldErrors={fieldErrors}
                  isDirty={isDirty}
                  isSubmitting={isSubmitting}
                  hasGeneratedResult={Boolean(generatedResult)}
                  onFieldChange={updateField}
                  onReset={resetBrief}
                  onSubmit={() => submitBrief('all')}
                />
              </div>

              <div
                className={`w-full min-w-0 flex-1 lg:block ${
                  mobileTab === 'results' ? 'block' : 'hidden'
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
        </main>
      </div>

      <ToastNotice toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
