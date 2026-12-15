const VARIANT_STYLES = {
  ghost:
    'bg-transparent text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]',
  secondary:
    'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]',
};

export function IconButton({
  icon: Icon,
  label,
  variant = 'ghost',
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[4px] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 sm:h-[32px] sm:w-[32px] ${
        VARIANT_STYLES[variant] || VARIANT_STYLES.ghost
      } ${className}`}
      {...props}
    >
      {Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : null}
    </button>
  );
}
