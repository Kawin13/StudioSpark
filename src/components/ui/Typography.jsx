export function DisplayHeading({ as: Tag = 'h1', children, className = '' }) {
  return (
    <Tag
      className={`studio-display text-[28px] leading-[1.12] tracking-[-0.02em] text-[var(--text-primary)] sm:text-[34px] lg:text-[36px] ${className}`}
    >
      {children}
    </Tag>
  );
}

export function SectionHeading({ as: Tag = 'h2', children, className = '', ...props }) {
  return (
    <Tag
      className={`text-[18px] font-semibold leading-[26px] tracking-[-0.015em] text-[var(--text-primary)] sm:text-[20px] sm:leading-[28px] ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function Eyebrow({ children, tone = 'secondary', className = '' }) {
  const toneClass =
    tone === 'accent'
      ? 'text-[var(--accent-primary)]'
      : tone === 'error'
        ? 'text-[var(--status-error)]'
        : 'text-[var(--text-secondary)]';

  return (
    <span
      className={`block text-[12px] font-medium leading-4 tracking-[0.01em] ${toneClass} ${className}`}
    >
      {children}
    </span>
  );
}

export function BodyText({ as: Tag = 'p', tone = 'secondary', children, className = '' }) {
  const toneClass =
    tone === 'primary'
      ? 'text-[var(--text-primary)]'
      : tone === 'muted'
        ? 'text-[var(--text-muted)]'
        : 'text-[var(--text-secondary)]';

  return (
    <Tag className={`text-[14px] leading-[22px] ${toneClass} ${className}`}>
      {children}
    </Tag>
  );
}

export function MonoMeta({ children, tone = 'secondary', className = '', ...props }) {
  const toneClass =
    tone === 'accent'
      ? 'text-[var(--accent-primary)]'
      : tone === 'muted'
        ? 'text-[var(--text-muted)]'
        : 'text-[var(--text-secondary)]';

  return (
    <span
      className={`studio-num text-[12px] leading-4 ${toneClass} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
