import { BodyText, Eyebrow } from './ui/Typography.jsx';

export function EmptyResultsState() {
  return (
    <section aria-labelledby="live-brief-note-heading">
      <div className="mb-3 h-[2px] w-8 bg-[var(--accent-primary)]" aria-hidden="true" />

      <Eyebrow id="live-brief-note-heading" tone="primary">
        Live Brief
      </Eyebrow>

      <BodyText className="mt-2 text-[14px] leading-[1.65]">
        Complete the brief to generate five strategic YouTube title angles, editorial descriptions,
        hashtags, and a live preview sheet.
      </BodyText>
    </section>
  );
}
