export function DisplayHeading({ as: Tag = 'h1', children, className = '', ...props }) {
  return (
    <Tag
      className={`studio-display font-normal text-[36px] leading-[1.06] tracking-[-0.01em] text-[var(--text-primary)] sm:text-[46px] lg:text-[50px] ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function SectionHeading({ as: Tag = 'h2', children, className = '', ...props }) {
  return (
    <Tag
      className={`studio-display font-normal text-[25px] leading-[1.14] tracking-[-0.005em] text-[var(--text-primary)] sm:text-[28px] ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function Eyebrow({ children, tone = 'secondary', className = '', ...props }) {
  const toneClass =
    tone === 'accent'
      ? 'text-[var(--accent-primary)]'
      : tone === 'error'
        ? 'text-[var(--status-error)]'
        : tone === 'muted'
          ? 'text-[var(--text-muted)]'
          : 'text-[var(--text-secondary)]';

  return (
    <span
      className={`studio-mono block text-[11px] font-medium uppercase leading-4 tracking-[0.09em] ${toneClass} ${className}`}
      {...props}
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
    <Tag className={`text-[15px] leading-[1.68] ${toneClass} ${className}`}>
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
        : tone === 'primary'
          ? 'text-[var(--text-primary)]'
          : 'text-[var(--text-secondary)]';

  return (
    <span
      className={`studio-mono text-[11px] leading-4 sm:text-[12px] ${toneClass} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
