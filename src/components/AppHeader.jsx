import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Copy, Download, History, Plus } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { MonoMeta } from './ui/Typography.jsx';

export function AppHeader({
  historyCount = 0,
  hasGeneratedResult = false,
  canExportSelectedTitle = false,
  onOpenHistory,
  onNewBrief,
  onExportPackage,
  onCopyAll,
  historyTriggerRef,
}) {
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!hasGeneratedResult) {
      setExportMenuOpen(false);
    }
  }, [hasGeneratedResult]);

  useEffect(() => {
    if (!exportMenuOpen) {
      return undefined;
    }

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setExportMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setExportMenuOpen(false);
      }
    };

    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [exportMenuOpen]);

  return (
    <header className="sticky top-0 z-30 h-[60px] shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex h-full w-full max-w-[1220px] items-center justify-between gap-2 px-3.5 sm:gap-3 sm:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {/* Minimal archival vinyl/aperture geometric studio emblem */}
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)]"
            aria-hidden="true"
          >
            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[var(--accent-primary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
            </span>
          </span>

          <div className="flex min-w-0 items-baseline gap-2.5">
            <span className="studio-display whitespace-nowrap text-[21px] font-medium leading-none tracking-[-0.02em] text-[var(--text-primary)] sm:text-[24px]">
              StudioSpark
            </span>
            <span className="hidden text-[var(--border-strong)] sm:inline" aria-hidden="true">
              /
            </span>
            <span className="hidden truncate text-[13px] font-medium text-[var(--text-secondary)] sm:inline">
              YouTube Release Studio
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            ref={historyTriggerRef}
            type="button"
            onClick={onOpenHistory}
            aria-label={`Open generation history (${historyCount} saved)`}
            className="inline-flex h-[38px] items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] sm:h-[36px] sm:gap-2 sm:px-3"
          >
            <History className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span className="hidden sm:inline">History</span>
            <MonoMeta
              tone="primary"
              className="rounded-[3px] bg-[var(--bg-secondary)] px-1.5 py-0.5 text-[11px] font-medium"
            >
              {historyCount}
            </MonoMeta>
          </button>

          <Button
            variant="secondary"
            icon={Plus}
            onClick={onNewBrief}
            aria-label="New Release"
            className="h-[38px] px-2.5 text-[13px] sm:h-[36px] sm:px-3"
          >
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">New Release</span>
          </Button>

          {hasGeneratedResult ? (
            <div ref={menuRef} className="relative hidden sm:block">
              <button
                type="button"
                aria-expanded={exportMenuOpen}
                aria-haspopup="menu"
                onClick={() => setExportMenuOpen((prev) => !prev)}
                className="inline-flex h-[36px] items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 text-[13px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
              >
                <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Export</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[var(--text-secondary)] transition-transform duration-150 ${
                    exportMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {exportMenuOpen ? (
                <div
                  role="menu"
                  aria-label="Export options"
                  className="studio-popover-enter absolute right-0 top-[calc(100%+6px)] z-40 w-[220px] rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-[var(--shadow-popover)]"
                >
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!canExportSelectedTitle}
                    onClick={() => {
                      setExportMenuOpen(false);
                      onExportPackage?.('md');
                    }}
                    className="flex w-full items-center gap-2.5 rounded-[3px] px-2.5 py-2 text-left text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Download className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                    <span>Export Markdown (.md)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!canExportSelectedTitle}
                    onClick={() => {
                      setExportMenuOpen(false);
                      onExportPackage?.('txt');
                    }}
                    className="flex w-full items-center gap-2.5 rounded-[3px] px-2.5 py-2 text-left text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Download className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                    <span>Export Plain Text (.txt)</span>
                  </button>
                  <div className="my-1 border-t border-[var(--border-subtle)]" />
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!canExportSelectedTitle}
                    onClick={() => {
                      setExportMenuOpen(false);
                      onCopyAll?.();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-[3px] px-2.5 py-2 text-left text-[13px] font-medium text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-light)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy All Content</span>
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
