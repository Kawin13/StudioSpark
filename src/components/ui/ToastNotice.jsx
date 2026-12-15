import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { IconButton } from './IconButton.jsx';

const TOAST_STYLES = {
  info: {
    container: 'border-[var(--accent-border)] bg-[var(--bg-surface)]',
    iconClass: 'text-[var(--accent-primary)]',
    Icon: Info,
  },
  success: {
    container: 'border-[var(--status-success-border)] bg-[var(--bg-surface)]',
    iconClass: 'text-[var(--status-success)]',
    Icon: CheckCircle2,
  },
  warning: {
    container: 'border-[var(--status-warning-border)] bg-[var(--bg-surface)]',
    iconClass: 'text-[var(--status-warning)]',
    Icon: AlertTriangle,
  },
  error: {
    container: 'border-[var(--status-error-border)] bg-[var(--bg-surface)]',
    iconClass: 'text-[var(--status-error)]',
    Icon: AlertCircle,
  },
};

export function ToastNotice({ toast, onDismiss }) {
  if (!toast) {
    return null;
  }

  const config = TOAST_STYLES[toast.tone] || TOAST_STYLES.info;
  const Icon = config.Icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-end sm:inset-x-auto sm:right-6 sm:bottom-6"
    >
      <div
        className={`studio-toast-enter pointer-events-auto flex w-full max-w-[380px] items-center justify-between gap-3 rounded-[4px] border px-4 py-3 shadow-[var(--shadow-popover)] ${config.container}`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <Icon className={`h-4 w-4 shrink-0 ${config.iconClass}`} aria-hidden="true" />
          <p className="line-clamp-2 text-[13px] font-medium leading-[18px] text-[var(--text-primary)]">
            {toast.message}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {toast.actionLabel && toast.onAction ? (
            <button
              type="button"
              onClick={toast.onAction}
              className="inline-flex min-h-[34px] items-center rounded-[4px] border border-[var(--accent-border)] bg-[var(--accent-light)] px-2.5 text-[12px] font-semibold text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-white"
            >
              {toast.actionLabel}
            </button>
          ) : null}
          <IconButton
            icon={X}
            label="Dismiss notification"
            onClick={onDismiss}
            className="h-[34px] w-[34px] sm:h-[28px] sm:w-[28px]"
          />
        </div>
      </div>
    </div>
  );
}
