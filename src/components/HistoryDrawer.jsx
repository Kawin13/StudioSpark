import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Clapperboard,
  History,
  Music2,
  Trash2,
  X,
} from 'lucide-react';
import { formatFullDateTime, formatSessionTimestamp } from '../utils/dateFormat.js';
import { Badge } from './ui/Badge.jsx';
import { Button } from './ui/Button.jsx';
import { IconButton } from './ui/IconButton.jsx';
import { BodyText, Eyebrow, MonoMeta, SectionHeading } from './ui/Typography.jsx';

export function HistoryDrawer({
  sessions = [],
  activeSessionId = null,
  storageWarning = null,
  isOpen = false,
  onSelectSession,
  onDeleteSession,
  onClearAll,
  onDismissStorageWarning,
  onClose,
  returnFocusRef,
}) {
  const [confirmingClearAll, setConfirmingClearAll] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const closeButtonRef = useRef(null);
  const wasOpenRef = useRef(false);
  const clearAllButtonRef = useRef(null);
  const clearCancelButtonRef = useRef(null);
  const deleteTriggerRefs = useRef(new Map());
  const deleteCancelButtonRef = useRef(null);
  const wasConfirmingClearRef = useRef(false);
  const lastConfirmDeleteIdRef = useRef(null);

  useEffect(() => {
    setConfirmDeleteId(null);
    setConfirmingClearAll(false);
  }, [activeSessionId, sessions.length, isOpen]);

  const cancelClearAll = useCallback(() => {
    setConfirmingClearAll(false);
  }, []);

  const cancelDeleteItem = useCallback(() => {
    setConfirmDeleteId(null);
  }, []);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();

      const handleKeyDown = (event) => {
        if (event.key === 'Escape') {
          if (confirmingClearAll || confirmDeleteId) {
            return;
          }
          onClose?.();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef?.current?.focus();
    }
    return undefined;
  }, [isOpen, onClose, returnFocusRef, confirmingClearAll, confirmDeleteId]);

  useEffect(() => {
    if (!confirmingClearAll) {
      if (wasConfirmingClearRef.current) {
        wasConfirmingClearRef.current = false;
        clearAllButtonRef.current?.focus();
      }
      return undefined;
    }

    wasConfirmingClearRef.current = true;
    clearCancelButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        cancelClearAll();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [confirmingClearAll, cancelClearAll]);

  useEffect(() => {
    if (!confirmDeleteId) {
      if (lastConfirmDeleteIdRef.current) {
        const restoreId = lastConfirmDeleteIdRef.current;
        lastConfirmDeleteIdRef.current = null;
        deleteTriggerRefs.current.get(restoreId)?.focus();
      }
      return undefined;
    }

    lastConfirmDeleteIdRef.current = confirmDeleteId;
    deleteCancelButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        cancelDeleteItem();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [confirmDeleteId, cancelDeleteItem]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Generation history"
    >
      <div
        className="studio-backdrop-enter fixed inset-0 bg-[var(--bg-scrim)] transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="studio-drawer-enter relative z-10 flex h-full w-[min(92vw,400px)] flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-popover)]">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="min-w-0">
            <Eyebrow tone="muted">Archive</Eyebrow>
            <div className="mt-1 flex items-center gap-2">
              <SectionHeading as="h2" className="text-[24px] leading-none">
                Saved Releases
              </SectionHeading>
              <Badge variant="neutral">{sessions.length}</Badge>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {sessions.length > 0 && !confirmingClearAll ? (
              <Button
                ref={clearAllButtonRef}
                variant="ghost"
                onClick={() => {
                  setConfirmDeleteId(null);
                  setConfirmingClearAll(true);
                }}
                className="h-[34px] px-2.5 text-[12px]"
              >
                Clear All
              </Button>
            ) : null}

            <IconButton
              ref={closeButtonRef}
              icon={X}
              label="Close history drawer"
              onClick={onClose}
            />
          </div>
        </div>

        {confirmingClearAll && sessions.length > 0 ? (
          <div
            role="region"
            aria-label="Confirm clear history"
            className="flex items-center justify-between gap-2 border-b border-[var(--status-error-border)] bg-[var(--status-error-tint)] px-5 py-3"
          >
            <span className="text-[12px] font-medium text-[var(--status-error)]">
              Delete all {sessions.length} saved releases?
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="danger"
                onClick={() => {
                  wasConfirmingClearRef.current = false;
                  setConfirmingClearAll(false);
                  onClearAll();
                }}
                className="h-[32px] px-2.5 text-[12px]"
              >
                Confirm
              </Button>
              <Button
                ref={clearCancelButtonRef}
                variant="ghost"
                onClick={cancelClearAll}
                className="h-[32px] px-2.5 text-[12px]"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : null}

        {storageWarning ? (
          <div
            role="status"
            className="flex items-start gap-2 border-b border-[var(--status-warning-border)] bg-[var(--status-warning-tint)] px-5 py-3"
          >
            <AlertTriangle
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-warning)]"
              aria-hidden="true"
            />
            <p className="flex-1 text-[12px] leading-4 text-[var(--text-primary)]">
              {storageWarning}
            </p>
            {onDismissStorageWarning ? (
              <IconButton
                icon={X}
                label="Dismiss storage warning"
                onClick={onDismissStorageWarning}
                className="h-7 w-7"
              />
            ) : null}
          </div>
        ) : null}

        {sessions.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 py-12 text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              <History className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
            </div>
            <BodyText tone="primary" className="text-[14px] font-medium">
              No saved releases yet
            </BodyText>
            <p className="mt-1.5 max-w-[230px] text-[13px] leading-[20px] text-[var(--text-secondary)]">
              Generated release packages save automatically in your browser so you can reopen and
              refine them anytime.
            </p>
          </div>
        ) : (
          <ul className="flex flex-1 flex-col divide-y divide-[var(--border-subtle)] overflow-y-auto px-4 py-2">
            {sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              const isConfirmingDelete = confirmDeleteId === session.id;
              const isMusic = session.brief.releaseType === 'music';
              const displayGenre =
                session.brief.customGenre || session.brief.genre || '';

              return (
                <li
                  key={session.id}
                  className={`group py-1.5 transition-colors duration-150 ${
                    isActive ? 'bg-[var(--accent-light)]/55' : ''
                  }`}
                >
                  <div
                    className={`flex items-start gap-2 rounded-[4px] border p-3 transition-colors duration-150 ${
                      isActive
                        ? 'border-[var(--accent-border)] border-l-[3px] border-l-[var(--accent-primary)] bg-[var(--accent-light)]'
                        : 'border-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-input)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteId(null);
                        onSelectSession(session.id);
                      }}
                      aria-current={isActive ? 'true' : undefined}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={isMusic ? 'music' : 'film'}>
                          {isMusic ? (
                            <Music2 className="h-2.5 w-2.5" aria-hidden="true" />
                          ) : (
                            <Clapperboard className="h-2.5 w-2.5" aria-hidden="true" />
                          )}
                          {isMusic ? 'Music' : 'Film'}
                        </Badge>
                        <time
                          dateTime={session.updatedAt}
                          title={formatFullDateTime(session.updatedAt)}
                          className="studio-mono truncate text-[11px] text-[var(--text-muted)]"
                        >
                          {formatSessionTimestamp(session.updatedAt)}
                        </time>
                      </div>
                      <p
                        className={`mt-1.5 truncate text-[14px] leading-[20px] text-[var(--text-primary)] ${
                          isActive ? 'font-semibold' : 'font-medium'
                        }`}
                      >
                        {session.brief.title}
                      </p>
                      {displayGenre ? (
                        <MonoMeta className="mt-0.5 block truncate text-[11px] text-[var(--text-secondary)]">
                          {displayGenre}
                        </MonoMeta>
                      ) : null}
                    </button>

                    {!isConfirmingDelete ? (
                      <IconButton
                        ref={(el) => {
                          if (el) {
                            deleteTriggerRefs.current.set(session.id, el);
                          } else {
                            deleteTriggerRefs.current.delete(session.id);
                          }
                        }}
                        icon={Trash2}
                        label={`Delete ${session.brief.title}`}
                        onClick={() => {
                          setConfirmingClearAll(false);
                          setConfirmDeleteId(session.id);
                        }}
                        className="opacity-85 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 sm:focus-visible:opacity-100"
                      />
                    ) : null}
                  </div>

                  {isConfirmingDelete ? (
                    <div
                      role="region"
                      aria-label={`Confirm delete ${session.brief.title}`}
                      className="mt-1.5 flex items-center justify-between gap-2 rounded-[4px] border border-[var(--status-error-border)] bg-[var(--status-error-tint)] px-3 py-2"
                    >
                      <span className="text-[12px] font-medium text-[var(--status-error)]">
                        Delete release?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="danger"
                          onClick={() => {
                            lastConfirmDeleteIdRef.current = null;
                            setConfirmDeleteId(null);
                            onDeleteSession(session.id);
                          }}
                          className="h-[32px] px-2.5 text-[12px] sm:h-[28px]"
                        >
                          Delete
                        </Button>
                        <Button
                          ref={deleteCancelButtonRef}
                          variant="ghost"
                          onClick={cancelDeleteItem}
                          className="h-[32px] px-2.5 text-[12px] sm:h-[28px]"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </aside>
    </div>
  );
}
