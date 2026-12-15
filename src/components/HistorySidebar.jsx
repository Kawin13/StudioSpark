import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Clock, Trash2, X } from 'lucide-react';
import { formatFullDateTime, formatSessionTimestamp } from '../utils/dateFormat.js';
import { Badge } from './ui/Badge.jsx';
import { Button } from './ui/Button.jsx';
import { IconButton } from './ui/IconButton.jsx';
import { BodyText, MonoMeta } from './ui/Typography.jsx';

function HistoryRailContent({
  sessions = [],
  activeSessionId = null,
  storageWarning = null,
  onSelectSession,
  onDeleteSession,
  onClearAll,
  onDismissStorageWarning,
  onClose,
  showCloseButton = false,
  closeButtonRef = null,
}) {
  const [confirmingClearAll, setConfirmingClearAll] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const clearAllButtonRef = useRef(null);
  const clearCancelButtonRef = useRef(null);
  const deleteTriggerRefs = useRef(new Map());
  const deleteCancelButtonRef = useRef(null);
  const wasConfirmingClearRef = useRef(false);
  const lastConfirmDeleteIdRef = useRef(null);

  useEffect(() => {
    setConfirmDeleteId(null);
    setConfirmingClearAll(false);
  }, [activeSessionId, sessions.length]);

  const cancelClearAll = useCallback(() => {
    setConfirmingClearAll(false);
  }, []);

  const cancelDeleteItem = useCallback(() => {
    setConfirmDeleteId(null);
  }, []);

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

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-3.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-[var(--text-primary)]">
            Saved Releases
          </span>
          <Badge variant="neutral">{sessions.length}</Badge>
        </div>

        <div className="flex items-center gap-1">
          {sessions.length > 0 && !confirmingClearAll ? (
            <Button
              ref={clearAllButtonRef}
              variant="ghost"
              onClick={() => {
                setConfirmDeleteId(null);
                setConfirmingClearAll(true);
              }}
              className="h-[36px] px-2.5 text-[12px] sm:h-[28px] sm:px-2"
            >
              Clear All
            </Button>
          ) : null}

          {showCloseButton ? (
            <IconButton
              ref={closeButtonRef}
              icon={X}
              label="Close history drawer"
              onClick={onClose}
            />
          ) : null}
        </div>
      </div>

      {confirmingClearAll && sessions.length > 0 ? (
        <div
          role="region"
          aria-label="Confirm clear history"
          className="flex items-center justify-between gap-2 border-b border-[var(--status-error-border)] bg-[var(--status-error-tint)] px-3.5 py-2.5"
        >
          <span className="text-[12px] font-medium text-[var(--status-error)]">
            Clear all {sessions.length}?
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="danger"
              onClick={() => {
                wasConfirmingClearRef.current = false;
                setConfirmingClearAll(false);
                onClearAll();
              }}
              className="h-[36px] px-2.5 text-[12px] sm:h-[28px]"
            >
              Confirm
            </Button>
            <Button
              ref={clearCancelButtonRef}
              variant="ghost"
              onClick={cancelClearAll}
              className="h-[36px] px-2.5 text-[12px] sm:h-[28px] sm:px-2"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : null}

      {storageWarning ? (
        <div
          role="status"
          className="flex items-start gap-2 border-b border-[var(--status-warning-border)] bg-[var(--status-warning-tint)] px-3.5 py-2.5"
        >
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-warning)]"
            aria-hidden="true"
          />
          <p className="flex-1 text-[12px] leading-4 text-[var(--text-primary)]">
            {storageWarning}
          </p>
          {onDismissStorageWarning ? (
            <button
              type="button"
              aria-label="Dismiss storage warning"
              onClick={onDismissStorageWarning}
              className="-mr-1 -mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}

      {sessions.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <Clock className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
          </div>
          <BodyText tone="primary" className="text-[13px] font-medium leading-[18px]">
            No saved releases yet
          </BodyText>
          <p className="mt-1.5 max-w-[205px] text-[12px] leading-[18px] text-[var(--text-secondary)]">
            Generated release packages are saved here automatically for quick editing.
          </p>
        </div>
      ) : (
        <ul className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-3">
          {sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            const isConfirmingDelete = confirmDeleteId === session.id;
            const isMusic = session.brief.releaseType === 'music';
            const displayGenre =
              session.brief.customGenre || session.brief.genre || '';

            return (
              <li
                key={session.id}
                className={`group rounded-[8px] border transition-colors duration-150 ${
                  isActive
                    ? 'border-[var(--accent-border)] bg-[var(--bg-surface)] shadow-[0_1px_2px_rgba(32,34,31,0.05)]'
                    : 'border-transparent bg-transparent hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]'
                }`}
              >
                <div className="flex items-start gap-1.5 p-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      onSelectSession(session.id);
                    }}
                    aria-current={isActive ? 'true' : undefined}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant={isMusic ? 'music' : 'film'}>
                        {isMusic ? 'Music' : 'Film'}
                      </Badge>
                      <time
                        dateTime={session.updatedAt}
                        title={formatFullDateTime(session.updatedAt)}
                        className="studio-num truncate text-[11px] text-[var(--text-secondary)]"
                      >
                        {formatSessionTimestamp(session.updatedAt)}
                      </time>
                    </div>
                    <p className="mt-1.5 truncate text-[13px] font-medium leading-[18px] text-[var(--text-primary)]">
                      {session.brief.title}
                    </p>
                    {displayGenre ? (
                      <MonoMeta className="mt-0.5 block truncate text-[11px]">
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
                      className="h-[38px] w-[38px] opacity-85 sm:h-[30px] sm:w-[30px] sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 sm:focus-visible:opacity-100"
                    />
                  ) : null}
                </div>

                {isConfirmingDelete ? (
                  <div
                    role="region"
                    aria-label={`Confirm delete ${session.brief.title}`}
                    className="flex items-center justify-between gap-2 border-t border-[var(--status-error-border)] bg-[var(--status-error-tint)] px-2.5 py-2"
                  >
                    <span className="text-[11px] font-medium text-[var(--status-error)]">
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
                        className="h-[36px] px-2.5 text-[11px] sm:h-[26px] sm:px-2"
                      >
                        Delete
                      </Button>
                      <Button
                        ref={deleteCancelButtonRef}
                        variant="ghost"
                        onClick={cancelDeleteItem}
                        className="h-[36px] px-2.5 text-[11px] sm:h-[26px] sm:px-2"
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
    </div>
  );
}

export function HistorySidebar({
  sessions = [],
  activeSessionId = null,
  storageWarning = null,
  onSelectSession,
  onDeleteSession,
  onClearAll,
  onDismissStorageWarning,
  isMobileOpen,
  onCloseMobile,
  returnFocusRef,
}) {
  const closeButtonRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isMobileOpen) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();

      const handleKeyDown = (event) => {
        if (event.key === 'Escape') {
          onCloseMobile();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef?.current?.focus();
    }
  }, [isMobileOpen, onCloseMobile, returnFocusRef]);

  return (
    <>
      <aside
        aria-label="Generation history"
        className="hidden lg:flex lg:w-[264px] lg:shrink-0 lg:flex-col lg:border-r lg:border-[var(--border-subtle)] lg:bg-[var(--bg-secondary)] xl:w-[280px]"
      >
        <HistoryRailContent
          sessions={sessions}
          activeSessionId={activeSessionId}
          storageWarning={storageWarning}
          onSelectSession={onSelectSession}
          onDeleteSession={onDeleteSession}
          onClearAll={onClearAll}
          onDismissStorageWarning={onDismissStorageWarning}
        />
      </aside>

      {isMobileOpen ? (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Generation history"
        >
          <div
            className="fixed inset-0 bg-[var(--bg-scrim)] transition-opacity duration-200"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-[min(86vw,320px)] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] shadow-xl">
            <HistoryRailContent
              sessions={sessions}
              activeSessionId={activeSessionId}
              storageWarning={storageWarning}
              onSelectSession={onSelectSession}
              onDeleteSession={onDeleteSession}
              onClearAll={onClearAll}
              onDismissStorageWarning={onDismissStorageWarning}
              showCloseButton
              onClose={onCloseMobile}
              closeButtonRef={closeButtonRef}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
