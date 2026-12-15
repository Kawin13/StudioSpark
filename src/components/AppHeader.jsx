import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Copy, Download, History, Plus } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { MonoMeta } from './ui/Typography.jsx';

export function AppHeader({
  historyCount = 0,
  hasGeneratedResult = false,
  canExportSelectedTitle = false,
  exportBlockedReason = '',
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
      <div className="mx-auto flex h-full w-full max-w-[1200px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-8">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-canvas)]"
            aria-hidden="true"
          >
            <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[var(--accent-primary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
            </span>
          </span>

          <div className="flex min-w-0 items-baseline gap-2.5">
            <span className="studio-display whitespace-nowrap text-[20px] font-medium leading-none tracking-[-0.02em] text-[var(--text-primary)] sm:text-[24px]">
              StudioSpark
            </span>
            <span className="hidden text-[var(--border-strong)] lg:inline" aria-hidden="true">
              /
            </span>
            <span className="hidden truncate text-[13px] font-medium text-[var(--text-secondary)] lg:inline">
              YouTube Release Studio
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            ref={historyTriggerRef}
            type="button"
            onClick={onOpenHistory}
            aria-label={`Open release archive (${historyCount} saved)`}
            className="inline-flex h-[44px] items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-[13px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] sm:h-[36px] sm:gap-2 sm:px-3"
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
            className="h-[44px] px-2 text-[13px] sm:h-[36px] sm:px-3"
          >
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">New Release</span>
          </Button>

          {hasGeneratedResult ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                aria-expanded={exportMenuOpen}
                aria-haspopup="menu"
                aria-label="Export options"
                title="Export release package"
                onClick={() => setExportMenuOpen((prev) => !prev)}
                className="inline-flex h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] px-2.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--text-secondary)] hover:bg-[var(--bg-surface)] sm:h-[36px] sm:min-w-0 sm:px-3"
              >
                <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span className="hidden sm:inline">Export</span>
                <ChevronDown
                  className={`hidden h-3.5 w-3.5 text-[var(--text-secondary)] transition-transform duration-150 sm:inline ${
                    exportMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {exportMenuOpen ? (
                <div
                  role="menu"
                  aria-label="Export options"
                  className="studio-popover-enter absolute right-0 top-[calc(100%+6px)] z-40 w-[236px] rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-[var(--shadow-popover)]"
                >
                  {!canExportSelectedTitle && exportBlockedReason ? (
                    <p className="border-b border-[var(--border-subtle)] px-2.5 py-2 text-[12px] leading-4 text-[var(--status-warning)]">
                      {exportBlockedReason}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!canExportSelectedTitle}
                    onClick={() => {
                      setExportMenuOpen(false);
                      onExportPackage?.('md');
                    }}
                    className="flex min-h-[40px] w-full items-center gap-2.5 rounded-[3px] px-2.5 py-2 text-left text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[36px]"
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
                    className="flex min-h-[40px] w-full items-center gap-2.5 rounded-[3px] px-2.5 py-2 text-left text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)] disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[36px]"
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
                    className="flex min-h-[40px] w-full items-center gap-2.5 rounded-[3px] px-2.5 py-2 text-left text-[13px] font-medium text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-light)] disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-[36px]"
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
