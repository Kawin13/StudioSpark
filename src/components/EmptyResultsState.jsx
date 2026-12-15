import { Download, Hash, Pencil, Sparkles } from 'lucide-react';
import { BodyText, DisplayHeading } from './ui/Typography.jsx';

const DELIVERABLES = [
  {
    icon: Sparkles,
    title: 'Five distinct YouTube title ideas',
    detail: 'Compare directions tailored to your release medium, mood, and audience.',
  },
  {
    icon: Pencil,
    title: 'Recommended title & creative rationale',
    detail: 'Highlight the strongest hook with clear reasoning, while keeping you in control.',
  },
  {
    icon: Hash,
    title: 'Editable description & discovery hashtags',
    detail: 'Refine copy directly in the workspace, copy snippets, or add and remove tags.',
  },
  {
    icon: Download,
    title: 'Ready-to-ship release export',
    detail: 'Copy your package or download Markdown and plain-text launch sheets.',
  },
];

export function EmptyResultsState() {
  return (
    <section
      aria-labelledby="empty-workspace-heading"
      className="flex min-h-[540px] flex-col justify-center rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-10 shadow-[var(--shadow-sheet)] sm:px-10 sm:py-12"
    >
      <div className="mx-auto w-full max-w-[560px]">
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--accent-border)] bg-[var(--accent-light)] text-[var(--accent-primary)]">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>

        <DisplayHeading id="empty-workspace-heading" as="h2" className="text-[30px] sm:text-[38px]">
          Your next great idea starts here.
        </DisplayHeading>

        <BodyText className="mt-3 max-w-[480px] text-[15px] leading-[24px]">
          Complete your release brief and generate YouTube-ready titles, descriptions, and
          hashtags.
        </BodyText>

        <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
          <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
            What gets prepared
          </p>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            {DELIVERABLES.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--accent-primary)]">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold leading-[19px] text-[var(--text-primary)]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-[18px] text-[var(--text-secondary)]">
                      {item.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
