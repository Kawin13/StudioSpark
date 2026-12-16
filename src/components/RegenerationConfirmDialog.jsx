import { useEffect, useRef } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Eyebrow, SectionHeading } from './ui/Typography.jsx';

export function RegenerationConfirmDialog({
  pending = null,
  isBusy = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const cancelBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!pending) {
      if (previousFocusRef.current) {
        const target = previousFocusRef.current;
        previousFocusRef.current = null;
        if (typeof target.focus === 'function') {
          target.focus();
        }
      }
      return undefined;
    }

    previousFocusRef.current = document.activeElement;
    cancelBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancel?.();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button:not(:disabled), [href], input:not(:disabled), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) {
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [pending, onCancel]);

  if (!pending) {
    return null;
  }

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="regen-confirm-title"
      aria-describedby="regen-confirm-desc"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="studio-backdrop-enter fixed inset-0 bg-[var(--bg-scrim)]"
        onClick={onCancel}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        className="studio-popover-enter relative z-10 w-full max-w-[440px] rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-popover)]"
      >
        <div className="flex items-start gap-3">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border border-[var(--status-warning-border)] bg-[var(--status-warning-tint)] text-[var(--status-warning)]"
            aria-hidden="true"
          >
            <AlertTriangle className="h-4.5 w-4.5" />
          </span>

          <div className="min-w-0 flex-1">
            <Eyebrow tone="muted">Confirm Regeneration</Eyebrow>
            <SectionHeading id="regen-confirm-title" as="h2" className="mt-1 text-[24px] leading-[1.15]">
              {pending.title}
            </SectionHeading>
          </div>
        </div>

        <div id="regen-confirm-desc" className="mt-4 space-y-2.5 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
          <p>
            You have customized{' '}
            <strong className="font-semibold text-[var(--text-primary)]">
              {pending.affectedEdits.join(', ')}
            </strong>
            . Regenerating will replace those edits once new AI results succeed.
          </p>
          <p className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-[13px] text-[var(--text-primary)]">
            {pending.preservesNote}
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            ref={cancelBtnRef}
            variant="secondary"
            disabled={isBusy}
            onClick={onCancel}
            className="h-[44px] sm:h-[38px]"
          >
            Keep My Edits
          </Button>
          <Button
            variant="primary"
            icon={RotateCw}
            disabled={isBusy}
            onClick={onConfirm}
            className="h-[44px] sm:h-[38px]"
          >
            Replace Content
          </Button>
        </div>
      </div>
    </div>
  );
}
