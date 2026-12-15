import { AlertCircle, RotateCw, X } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { IconButton } from './ui/IconButton.jsx';
import { BodyText, Eyebrow } from './ui/Typography.jsx';

const ERROR_CATEGORY_LABELS = {
  AI_TIMEOUT: 'Request Timeout',
  RATE_LIMITED: 'Rate Limit',
  NETWORK_ERROR: 'Connection Issue',
  AI_AUTH_ERROR: 'Server Configuration',
  SERVER_MISCONFIGURED: 'Server Configuration',
  AI_MODEL_UNAVAILABLE: 'Model Configuration',
  VALIDATION_ERROR: 'Validation Error',
  AI_INCOMPLETE_RESPONSE: 'Incomplete Response',
  AI_MALFORMED_RESPONSE: 'Malformed Response',
  AI_UPSTREAM_ERROR: 'Service Error',
};

export function ErrorState({
  code = '',
  title = 'Generation Failed',
  message = 'Unable to complete the request. Your content has been preserved.',
  retryable = false,
  onRetry = null,
  onDismiss = null,
}) {
  const categoryLabel = ERROR_CATEGORY_LABELS[code] || 'Request Error';

  return (
    <section
      role="alert"
      className="studio-stage-enter rounded-[4px] border border-[var(--status-error-border)] bg-[var(--status-error-tint)] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-error)]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <Eyebrow tone="error">{categoryLabel}</Eyebrow>
            <h2 className="mt-1 text-[16px] font-semibold text-[var(--text-primary)]">
              {title}
            </h2>
            <BodyText tone="primary" className="mt-1 text-[14px]">
              {message}
            </BodyText>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {retryable && onRetry ? (
            <Button
              variant="secondary"
              icon={RotateCw}
              onClick={onRetry}
              className="h-[44px] sm:h-[36px]"
            >
              Try Again
            </Button>
          ) : null}
          {onDismiss ? (
            <IconButton
              icon={X}
              label="Dismiss error"
              onClick={onDismiss}
              className="h-[44px] w-[44px] sm:h-[36px] sm:w-[36px]"
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}
