const VARIANT_STYLES = {
  primary:
    'bg-[var(--accent-primary)] text-white border border-transparent hover:bg-[var(--accent-hover)] active:translate-y-[0.5px] h-[46px] px-5 text-[14px] sm:text-[15px] font-semibold',
  secondary:
    'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] hover:border-[var(--text-secondary)] active:translate-y-[0.5px] disabled:text-[var(--text-disabled)] h-[42px] sm:h-[38px] px-3.5 text-[14px] font-medium',
  ghost:
    'bg-transparent text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] disabled:text-[var(--text-disabled)] h-[40px] sm:h-[34px] px-3 text-[13px] font-medium',
  danger:
    'bg-[var(--status-error-tint)] text-[var(--status-error)] border border-[var(--status-error-border)] hover:bg-[var(--status-error-hover)] h-[40px] sm:h-[34px] px-3 text-[13px] font-medium',
};

export function Button({
  children,
  variant = 'secondary',
  type = 'button',
  fullWidth = false,
  icon: Icon = null,
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-[8px] leading-none transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
        VARIANT_STYLES[variant] || VARIANT_STYLES.secondary
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {Icon ? <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
      <span>{children}</span>
    </button>
  );
}
