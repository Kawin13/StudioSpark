import { AlertCircle, RotateCw, X } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { IconButton } from './ui/IconButton.jsx';
import { BodyText } from './ui/Typography.jsx';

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
      className="rounded-[12px] border border-[var(--status-error-border)] bg-[var(--status-error-tint)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-error)]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[var(--status-error)]">
              Request Error
            </p>
            <h2 className="mt-0.5 text-[17px] font-semibold text-[var(--text-primary)]">
              {title}
            </h2>
            <BodyText tone="primary" className="mt-1.5">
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
