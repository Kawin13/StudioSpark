import { X } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { SkeletonBar, Spinner } from './ui/Spinner.jsx';
import { BodyText } from './ui/Typography.jsx';

export function LoadingState({ releaseTitle = '', onCancel = null }) {
  const label = releaseTitle.trim()
    ? `Preparing YouTube release package for "${releaseTitle.trim()}"...`
    : 'Preparing YouTube release package...';

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sheet)] sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-5">
        <div className="flex items-center gap-2.5">
          <Spinner size="md" label="Generating" />
          <BodyText tone="primary" className="font-medium">
            {label}
          </BodyText>
        </div>

        {onCancel ? (
          <Button variant="secondary" icon={X} onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>

      <div className="mt-7 flex flex-col gap-8">
        <div>
          <p className="mb-3 text-[15px] font-semibold text-[var(--text-primary)]">
            Title ideas
          </p>
          <div className="flex flex-col gap-2.5">
            <SkeletonBar className="h-12 w-full" />
            <SkeletonBar className="h-12 w-full" />
            <SkeletonBar className="h-12 w-full" />
            <SkeletonBar className="h-12 w-full" />
            <SkeletonBar className="h-12 w-full" />
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-6">
          <p className="mb-3 text-[15px] font-semibold text-[var(--text-primary)]">
            Recommended title
          </p>
          <div className="flex flex-col gap-2.5 rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-light)] p-5">
            <SkeletonBar className="h-7 w-3/4 bg-[var(--bg-surface)]" />
            <SkeletonBar className="h-4 w-11/12 bg-[var(--bg-surface)]" />
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-6">
          <p className="mb-3 text-[15px] font-semibold text-[var(--text-primary)]">
            YouTube description
          </p>
          <SkeletonBar className="h-[140px] w-full" />
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-6">
          <p className="mb-3 text-[15px] font-semibold text-[var(--text-primary)]">
            Hashtags
          </p>
          <div className="flex flex-wrap gap-2">
            <SkeletonBar className="h-8 w-24 rounded-full" />
            <SkeletonBar className="h-8 w-28 rounded-full" />
            <SkeletonBar className="h-8 w-20 rounded-full" />
            <SkeletonBar className="h-8 w-24 rounded-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
