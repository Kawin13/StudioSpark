import { History, Plus } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { MonoMeta } from './ui/Typography.jsx';

export function AppHeader({
  historyCount = 0,
  onOpenHistory,
  onNewBrief,
  historyTriggerRef,
}) {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          ref={historyTriggerRef}
          type="button"
          onClick={onOpenHistory}
          aria-label={`Open generation history (${historyCount} saved)`}
          className="inline-flex h-[40px] items-center gap-2 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-secondary)] lg:hidden"
        >
          <History className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
          <MonoMeta>{historyCount}</MonoMeta>
        </button>

        <div className="flex min-w-0 items-baseline gap-2.5">
          <span className="studio-display truncate text-[26px] leading-none tracking-[-0.02em] text-[var(--text-primary)] sm:text-[28px]">
            StudioSpark
          </span>
          <span className="hidden text-[var(--border-strong)] sm:inline" aria-hidden="true">
            /
          </span>
          <span className="hidden truncate text-[13px] font-medium text-[var(--text-secondary)] sm:inline">
            Creative Release Studio
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button
          variant="secondary"
          icon={Plus}
          onClick={onNewBrief}
          className="h-[38px] px-3 text-[13px] sm:h-[36px] sm:px-3.5"
        >
          New Brief
        </Button>
      </div>
    </header>
  );
}
