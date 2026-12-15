import { X } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { SkeletonBar, Spinner } from './ui/Spinner.jsx';
import { BodyText, Eyebrow } from './ui/Typography.jsx';

export function LoadingState({ releaseTitle = '', onCancel = null }) {
  const label = releaseTitle.trim()
    ? `Preparing release sheet for "${releaseTitle.trim()}"...`
    : 'Preparing YouTube release sheet...';

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:px-10 sm:py-9"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-5">
        <div className="flex items-center gap-2.5">
          <Spinner size="md" label="Generating" />
          <BodyText tone="primary" className="text-[14px] font-medium">
            {label}
          </BodyText>
        </div>

        {onCancel ? (
          <Button variant="secondary" icon={X} onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>

      <div className="mt-8 flex flex-col gap-9">
        <div className="border-l-[3px] border-l-[var(--accent-primary)] pl-5">
          <Eyebrow tone="accent" className="mb-3">
            EXPORT TITLE
          </Eyebrow>
          <SkeletonBar className="h-9 w-3/4" />
          <SkeletonBar className="mt-3 h-4 w-11/12" />
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-8">
          <p className="studio-display mb-4 text-[26px] leading-[1.14] text-[var(--text-primary)]">
            Five title strategies
          </p>
          <div className="flex flex-col divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            <div className="py-3"><SkeletonBar className="h-6 w-11/12" /></div>
            <div className="py-3"><SkeletonBar className="h-6 w-10/12" /></div>
            <div className="py-3"><SkeletonBar className="h-6 w-full" /></div>
            <div className="py-3"><SkeletonBar className="h-6 w-9/12" /></div>
            <div className="py-3"><SkeletonBar className="h-6 w-10/12" /></div>
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-8">
          <p className="studio-display mb-3 text-[26px] leading-[1.14] text-[var(--text-primary)]">
            YouTube description
          </p>
          <SkeletonBar className="h-[150px] w-full" />
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-8">
          <p className="studio-display mb-3 text-[26px] leading-[1.14] text-[var(--text-primary)]">
            Hashtags
          </p>
          <div className="flex flex-wrap gap-2">
            <SkeletonBar className="h-7 w-24" />
            <SkeletonBar className="h-7 w-28" />
            <SkeletonBar className="h-7 w-20" />
            <SkeletonBar className="h-7 w-24" />
          </div>
        </div>
      </div>
    </section>
  );
}
