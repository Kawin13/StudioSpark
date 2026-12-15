import { AlertCircle, RotateCw, X } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Card } from './ui/Card.jsx';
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
    <Card
      variant="error"
      role="alert"
      eyebrow="Request Error"
      eyebrowTone="error"
      title={title}
      actions={
        <div className="flex items-center gap-1.5">
          {retryable && onRetry ? (
            <Button variant="secondary" icon={RotateCw} onClick={onRetry}>
              Try Again
            </Button>
          ) : null}
          {onDismiss ? (
            <IconButton icon={X} label="Dismiss error" onClick={onDismiss} />
          ) : null}
        </div>
      }
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-error)]"
          aria-hidden="true"
        />
        <BodyText tone="primary">{message}</BodyText>
      </div>
    </Card>
  );
}
