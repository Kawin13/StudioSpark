import { Eyebrow, SectionHeading } from './Typography.jsx';

const CARD_VARIANTS = {
  default:
    'bg-[var(--bg-surface)] border-[var(--border-subtle)] shadow-[var(--shadow-sheet)]',
  inset: 'bg-[var(--bg-secondary)] border-[var(--border-subtle)]',
  highlight:
    'bg-[var(--accent-light)] border-[var(--accent-border)]',
  error: 'bg-[var(--status-error-tint)] border-[var(--status-error-border)]',
};

export function Card({
  eyebrow = '',
  eyebrowTone = 'secondary',
  title = '',
  actions = null,
  variant = 'default',
  as: Tag = 'section',
  children,
  className = '',
  ...props
}) {
  return (
    <Tag
      className={`rounded-[12px] border p-5 sm:p-6 ${
        CARD_VARIANTS[variant] || CARD_VARIANTS.default
      } ${className}`}
      {...props}
    >
      {(eyebrow || title || actions) && (
        <header className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            {eyebrow ? <Eyebrow tone={eyebrowTone}>{eyebrow}</Eyebrow> : null}
            {title ? <SectionHeading className="mt-0.5">{title}</SectionHeading> : null}
          </div>
          {actions ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
          ) : null}
        </header>
      )}
      {children}
    </Tag>
  );
}
