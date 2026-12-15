import { Clapperboard, History, Menu, Music2, Plus, Sparkles } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { MonoMeta } from './ui/Typography.jsx';

export function AppHeader({
  historyCount = 0,
  releaseTitle = '',
  releaseType = 'music',
  isSubmitting = false,
  onOpenHistory,
  onNewBrief,
  historyTriggerRef,
}) {
  const isMusic = releaseType === 'music';
  const trimmedTitle = releaseTitle.trim();

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 sm:px-6 xl:px-7">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          ref={historyTriggerRef}
          type="button"
          onClick={onOpenHistory}
          aria-label={`Open generation history (${historyCount} saved)`}
          className="inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-input)] px-2 text-[13px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] sm:h-[40px] sm:gap-2 sm:px-2.5 xl:hidden"
        >
          <Menu className="h-4 w-4 text-[var(--text-primary)]" aria-hidden="true" />
          <History className="hidden h-3.5 w-3.5 text-[var(--accent-primary)] sm:inline" aria-hidden="true" />
          <MonoMeta className="font-semibold text-[var(--text-primary)]">{historyCount}</MonoMeta>
        </button>

        {/* Compact brand shown below xl where fixed left rail is collapsed */}
        <div className="flex shrink-0 items-center gap-2 xl:hidden">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] bg-[var(--accent-primary)] text-white"
            aria-hidden="true"
          >
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="studio-display whitespace-nowrap text-[22px] leading-none tracking-[-0.02em] text-[var(--text-primary)] sm:text-[24px]">
            StudioSpark
          </span>
        </div>

        {/* Desktop studio workspace context shown at xl alongside the left sidebar */}
        <div className="hidden min-w-0 items-center gap-2.5 xl:flex">
          <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-secondary)]">
            {isMusic ? (
              <Music2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            ) : (
              <Clapperboard className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            )}
            <span>{isMusic ? 'Music Release' : 'Film Release'}</span>
          </span>

          <span className="text-[var(--border-strong)]" aria-hidden="true">
            /
          </span>

          <span className="max-w-[340px] truncate text-[14px] font-medium text-[var(--text-primary)]">
            {trimmedTitle || 'Untitled Release'}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-1 text-[12px] font-medium text-[var(--text-secondary)] md:inline-flex">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isSubmitting
                ? 'bg-[var(--accent-primary)] animate-pulse'
                : 'bg-[var(--status-success)]'
            }`}
            aria-hidden="true"
          />
          <span>{isSubmitting ? 'Generating via Gemini' : 'YouTube Idea Machine'}</span>
        </span>

        <div className="xl:hidden">
          <Button
            variant="secondary"
            icon={Plus}
            onClick={onNewBrief}
            aria-label="New Brief"
            className="h-[38px] px-2.5 text-[13px] sm:px-3"
          >
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">New Brief</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
