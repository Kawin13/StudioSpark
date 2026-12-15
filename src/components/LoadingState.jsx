import { X } from 'lucide-react';
import { Button } from './ui/Button.jsx';
import { Card } from './ui/Card.jsx';
import { SkeletonBar, Spinner } from './ui/Spinner.jsx';
import { BodyText } from './ui/Typography.jsx';

export function LoadingState({ releaseTitle = '', onCancel = null }) {
  const label = releaseTitle.trim()
    ? `Preparing YouTube package for "${releaseTitle.trim()}"...`
    : 'Preparing YouTube content package...';

  return (
    <Card className="sm:p-8" aria-live="polite" aria-busy="true">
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

      <div className="mt-6 flex flex-col gap-8">
        <div>
          <p className="mb-3 text-[13px] font-semibold text-[var(--text-secondary)]">
            1. Title Suggestions
          </p>
          <div className="flex flex-col gap-2.5">
            <SkeletonBar className="h-11 w-full" />
            <SkeletonBar className="h-11 w-full" />
            <SkeletonBar className="h-11 w-full" />
            <SkeletonBar className="h-11 w-full" />
            <SkeletonBar className="h-11 w-full" />
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-6">
          <p className="mb-3 text-[13px] font-semibold text-[var(--text-secondary)]">
            2. Recommended Title & Rationale
          </p>
          <div className="flex flex-col gap-2.5 rounded-[10px] bg-[var(--bg-canvas)] p-5">
            <SkeletonBar className="h-7 w-3/4" />
            <SkeletonBar className="h-4 w-11/12" />
          </div>
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-6">
          <p className="mb-3 text-[13px] font-semibold text-[var(--text-secondary)]">
            3. YouTube Description
          </p>
          <SkeletonBar className="h-[140px] w-full" />
        </div>

        <div className="border-t border-[var(--border-subtle)] pt-6">
          <p className="mb-3 text-[13px] font-semibold text-[var(--text-secondary)]">
            4. Hashtags
          </p>
          <div className="flex flex-wrap gap-2">
            <SkeletonBar className="h-8 w-24 rounded-full" />
            <SkeletonBar className="h-8 w-28 rounded-full" />
            <SkeletonBar className="h-8 w-20 rounded-full" />
            <SkeletonBar className="h-8 w-24 rounded-full" />
          </div>
        </div>
      </div>
    </Card>
  );
}
