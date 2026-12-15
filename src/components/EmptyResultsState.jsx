import { Sparkles } from 'lucide-react';
import { BodyText, SectionHeading } from './ui/Typography.jsx';

export function EmptyResultsState() {
  return (
    <section
      aria-labelledby="empty-workspace-heading"
      className="px-1 py-4"
    >
      <div className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-[4px] border border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent-primary)]">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
      </div>

      <SectionHeading id="empty-workspace-heading" as="h2" className="text-[26px] leading-[1.16]">
        Your next great idea starts here.
      </SectionHeading>

      <BodyText className="mt-2.5 text-[14px] leading-[22px]">
        Complete your release brief and we&apos;ll prepare five title ideas, a recommended title, a
        YouTube description, and discovery hashtags.
      </BodyText>
    </section>
  );
}
