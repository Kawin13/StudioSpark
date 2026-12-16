import { EmptyResultsState } from './EmptyResultsState.jsx';
import { ErrorState } from './ErrorState.jsx';
import { GeneratedResultsView } from './GeneratedResultsView.jsx';
import { LoadingState } from './LoadingState.jsx';

export function ResultWorkspace({
  status = 'idle',
  brief = null,
  sessionKey = 'draft',
  sheetNumber = null,
  releaseTitle = '',
  releaseType = 'music',
  creator = '',
  genre = '',
  generatedResult = null,
  selectedTitleIndex = 0,
  recommendedTitleIndex = -1,
  regeneratingTarget = null,
  error = null,
  onCancel = null,
  onRetry = null,
  onDismissError = null,
  onRegenerateAll = null,
  onRegenerateSection = null,
  onSelectTitle = null,
  onEditTitle = null,
  onEditDescription = null,
  onAddHashtag = null,
  onRemoveHashtag = null,
  onExportPackage = null,
  onNotifyCopied = null,
  onCopyError = null,
}) {
  if (status === 'loading' && !generatedResult) {
    return <LoadingState releaseTitle={releaseTitle} onCancel={onCancel} />;
  }

  if (status === 'error' && error && !generatedResult) {
    return (
      <ErrorState
        code={error.code}
        title={error.title || 'Generation Failed'}
        message={error.message}
        retryable={Boolean(error.retryable)}
        onRetry={onRetry}
      />
    );
  }

  if (status === 'success' && generatedResult) {
    return (
      <GeneratedResultsView
        result={generatedResult}
        brief={brief}
        sessionKey={sessionKey}
        sheetNumber={sheetNumber}
        releaseTitle={releaseTitle}
        releaseType={releaseType}
        creator={creator}
        genre={genre}
        selectedTitleIndex={selectedTitleIndex}
        recommendedTitleIndex={recommendedTitleIndex}
        regeneratingTarget={regeneratingTarget}
        error={error}
        onRetry={onRetry}
        onDismissError={onDismissError}
        onCancel={onCancel}
        onRegenerateAll={onRegenerateAll}
        onRegenerateSection={onRegenerateSection}
        onSelectTitle={onSelectTitle}
        onEditTitle={onEditTitle}
        onEditDescription={onEditDescription}
        onAddHashtag={onAddHashtag}
        onRemoveHashtag={onRemoveHashtag}
        onExportPackage={onExportPackage}
        onNotifyCopied={onNotifyCopied}
        onCopyError={onCopyError}
      />
    );
  }

  return <EmptyResultsState />;
}
