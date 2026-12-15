import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Clapperboard,
  Music2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { formatFullDateTime, formatSessionTimestamp } from '../utils/dateFormat.js';
import { formatSheetNumber } from '../utils/storage.js';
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
  onCreateFirstRelease,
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
      aria-label="Release archive history"
    >
      <div
        className="studio-backdrop-enter fixed inset-0 bg-[var(--bg-scrim)] transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="studio-drawer-enter relative z-10 flex h-full w-[min(92vw,410px)] flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-popover)]">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="min-w-0">
            <Eyebrow tone="muted">Release Archive</Eyebrow>
            <div className="mt-1 flex items-center gap-2">
              <SectionHeading as="h2" className="text-[26px] leading-none">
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
                className="h-[36px] px-2.5 text-[12px]"
              >
                Clear All
              </Button>
            ) : null}

            <IconButton
              ref={closeButtonRef}
              icon={X}
              label="Close history drawer"
              onClick={onClose}
              className="h-[40px] w-[40px] sm:h-[34px] sm:w-[34px]"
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
                className="h-[36px] px-2.5 text-[12px] sm:h-[30px]"
              >
                Confirm
              </Button>
              <Button
                ref={clearCancelButtonRef}
                variant="ghost"
                onClick={cancelClearAll}
                className="h-[36px] px-2.5 text-[12px] sm:h-[30px]"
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
                className="h-8 w-8"
              />
            ) : null}
          </div>
        ) : null}

        {sessions.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center px-7 py-12 text-left">
            <div className="mb-4 h-[2px] w-9 bg-[var(--accent-primary)]" aria-hidden="true" />
            <Eyebrow tone="muted">Empty Archive</Eyebrow>
            <h3 className="studio-display mt-2 text-[28px] leading-[1.12] text-[var(--text-primary)]">
              No release sheets saved yet.
            </h3>
            <BodyText className="mt-2.5 text-[14px] leading-[1.6]">
              Generated YouTube titles, descriptions, and tags save locally in your browser so you
              can reopen and refine them anytime.
            </BodyText>
            {onCreateFirstRelease ? (
              <Button
                variant="primary"
                icon={Plus}
                onClick={onCreateFirstRelease}
                className="mt-6 h-[42px]"
              >
                Create your first release
              </Button>
            ) : null}
          </div>
        ) : (
          <ul className="flex flex-1 flex-col divide-y divide-[var(--border-subtle)] overflow-y-auto px-4 py-2">
            {sessions.map((session, idx) => {
              const isActive = session.id === activeSessionId;
              const isConfirmingDelete = confirmDeleteId === session.id;
              const isMusic = session.brief.releaseType === 'music';
              const displayGenre =
                session.brief.customGenre || session.brief.genre || '';
              const sheetLabel =
                formatSheetNumber(session.sheetNumber) ||
                formatSheetNumber(sessions.length - idx);

              return (
                <li
                  key={session.id}
                  className="py-1.5"
                >
                  <div
                    className={`group flex items-start gap-2 rounded-[4px] border p-3 transition-colors duration-150 ${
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
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <MonoMeta tone="muted" className="text-[11px] uppercase tracking-[0.05em]">
                          {sheetLabel}
                        </MonoMeta>
                        <MonoMeta
                          tone={isActive ? 'accent' : 'muted'}
                          className="text-[11px]"
                        >
                          {isActive ? 'Open' : 'Saved'}
                        </MonoMeta>
                      </div>

                      <p
                        className={`mt-1.5 truncate text-[15px] leading-[21px] text-[var(--text-primary)] ${
                          isActive ? 'font-semibold' : 'font-medium'
                        }`}
                      >
                        {session.brief.title}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Badge variant={isMusic ? 'music' : 'film'}>
                          {isMusic ? (
                            <Music2 className="h-2.5 w-2.5" aria-hidden="true" />
                          ) : (
                            <Clapperboard className="h-2.5 w-2.5" aria-hidden="true" />
                          )}
                          {isMusic ? 'Music' : 'Film'}
                        </Badge>
                        {displayGenre ? (
                          <span className="truncate text-[12px] text-[var(--text-secondary)]">
                            {displayGenre}
                          </span>
                        ) : null}
                        <span className="hidden text-[var(--border-strong)] sm:inline" aria-hidden="true">
                          ·
                        </span>
                        <time
                          dateTime={session.updatedAt}
                          title={formatFullDateTime(session.updatedAt)}
                          className="studio-mono whitespace-nowrap text-[11px] text-[var(--text-secondary)]"
                        >
                          {formatSessionTimestamp(session.updatedAt)}
                        </time>
                      </div>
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
                        className="h-[40px] w-[40px] opacity-85 sm:h-[32px] sm:w-[32px] sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 sm:focus-visible:opacity-100"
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
                        Delete release sheet?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="danger"
                          onClick={() => {
                            lastConfirmDeleteIdRef.current = null;
                            setConfirmDeleteId(null);
                            onDeleteSession(session.id);
                          }}
                          className="h-[36px] px-2.5 text-[12px] sm:h-[28px]"
                        >
                          Delete
                        </Button>
                        <Button
                          ref={deleteCancelButtonRef}
                          variant="ghost"
                          onClick={cancelDeleteItem}
                          className="h-[36px] px-2.5 text-[12px] sm:h-[28px]"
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
