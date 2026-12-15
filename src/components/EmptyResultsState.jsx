import { Card } from './ui/Card.jsx';
import { BodyText, DisplayHeading } from './ui/Typography.jsx';

const DELIVERABLES = [
  {
    index: '01',
    title: 'Five editable YouTube title suggestions',
    detail: 'Distinct angles tailored to your release type, mood, and audience.',
  },
  {
    index: '02',
    title: 'AI-recommended title & rationale',
    detail: 'Clear reasoning for the strongest hook, with one-click preference switching.',
  },
  {
    index: '03',
    title: 'Publish-ready YouTube description',
    detail: 'Editable copy structured for music premieres, trailers, or film releases.',
  },
  {
    index: '04',
    title: 'Editable discovery hashtags',
    detail: 'Relevant tags you can refine, copy, or export as Markdown or plain text.',
  },
];

export function EmptyResultsState() {
  return (
    <Card className="flex min-h-[520px] flex-col justify-center sm:p-10">
      <div className="mx-auto flex w-full max-w-[540px] flex-col py-4 sm:py-6">
        <p className="text-[12px] font-medium text-[var(--accent-primary)]">
          Step 2 · Generated Workspace
        </p>

        <DisplayHeading className="mt-2">
          Craft your next release.
        </DisplayHeading>

        <BodyText className="mt-3 text-[15px] leading-[24px]">
          Fill in the release brief to generate a tailored YouTube content package ready to
          edit, copy, and export:
        </BodyText>

        <ol className="mt-7 flex flex-col divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {DELIVERABLES.map((item) => (
            <li key={item.index} className="flex items-start gap-4 py-3.5">
              <span className="studio-num mt-0.5 text-[12px] font-semibold text-[var(--accent-primary)]">
                {item.index}
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-medium leading-5 text-[var(--text-primary)]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[13px] leading-[19px] text-[var(--text-secondary)]">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}
