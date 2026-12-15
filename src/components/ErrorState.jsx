import { AlertCircle, RotateCw, X } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { IconButton } from './ui/IconButton.jsx';
import { BodyText, Eyebrow } from './ui/Typography.jsx';

export function ErrorState({
  title = 'Generation Failed',
  message = 'Unable to complete the request. Your content has been preserved.',
  retryable = false,
  onRetry = null,
  onDismiss = null,
}) {
  return (
    <section
      role="alert"
      className="studio-stage-enter rounded-[4px] border border-[var(--status-error-border)] bg-[var(--status-error-tint)] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-error)]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <Eyebrow tone="error">Request Error</Eyebrow>
            <h2 className="mt-1 text-[16px] font-semibold text-[var(--text-primary)]">
              {title}
            </h2>
            <BodyText tone="primary" className="mt-1 text-[14px]">
              {message}
            </BodyText>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {retryable && onRetry ? (
            <Button variant="secondary" icon={RotateCw} onClick={onRetry}>
              Try Again
            </Button>
          ) : null}
          {onDismiss ? (
            <IconButton icon={X} label="Dismiss error" onClick={onDismiss} />
          ) : null}
        </div>
      </div>
    </section>
  );
}
