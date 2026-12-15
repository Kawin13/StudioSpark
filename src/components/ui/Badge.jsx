const VARIANT_CLASSES = {
  neutral:
    'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
  accent:
    'bg-[var(--accent-light)] text-[var(--accent-primary)] border-[var(--accent-border)]',
  violet:
    'bg-[var(--accent-light)] text-[var(--accent-primary)] border-[var(--accent-border)]',
  music:
    'bg-[var(--accent-light)] text-[var(--accent-primary)] border-[var(--accent-border)]',
  film:
    'bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border-strong)]',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`studio-num inline-flex items-center gap-1 whitespace-nowrap rounded-[5px] border px-2 py-0.5 text-[11px] font-medium leading-[15px] ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
