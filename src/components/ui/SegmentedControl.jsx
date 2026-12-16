import { useRef } from 'react';

export function SegmentedControl({
  options,
  value,
  onChange,
  ariaLabel,
  variant = 'pill',
  disabled = false,
  className = '',
}) {
  const tabRefs = useRef([]);

  const handleKeyDown = (event, currentIndex) => {
    if (disabled || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) {
      return;
    }

    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (currentIndex + delta + options.length) % options.length;
    const nextOption = options[nextIndex];
    if (nextOption) {
      onChange(nextOption.value);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const isChoiceCards = variant === 'choice';

  return (
    <div
      role={isChoiceCards ? 'radiogroup' : 'tablist'}
      aria-label={ariaLabel}
      className={
        isChoiceCards
          ? `grid grid-cols-2 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-input)] p-1 gap-1 ${className}`
          : `grid h-[42px] grid-cols-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1 ${className}`
      }
    >
      {options.map((option, index) => {
        const isActive = option.value === value;
        const Icon = option.icon || null;

        return (
          <button
            key={option.value}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role={isChoiceCards ? 'radio' : 'tab'}
            disabled={disabled}
            tabIndex={isActive ? 0 : -1}
            aria-checked={isChoiceCards ? isActive : undefined}
            aria-selected={isChoiceCards ? undefined : isActive}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={
              isChoiceCards
                ? `flex min-h-[46px] items-center justify-between gap-2 rounded-[3px] border px-3 py-2 text-left transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55 sm:px-3.5 ${
                    isActive
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-light)] text-[var(--text-primary)]'
                      : 'border-transparent bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                  }`
                : `inline-flex items-center justify-center gap-2 rounded-[3px] border text-[13px] font-medium leading-none transition-colors duration-150 ${
                    isActive
                      ? 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`
            }
          >
            <span className="flex min-w-0 items-center gap-2.5">
              {Icon ? (
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                  }`}
                  aria-hidden="true"
                />
              ) : null}
              <span className="min-w-0">
                <span
                  className={`block truncate text-[14px] leading-4 ${
                    isActive ? 'font-semibold text-[var(--accent-primary)]' : 'font-medium'
                  }`}
                >
                  {option.label}
                </span>
                {option.hint ? (
                  <span className="mt-0.5 hidden truncate text-[11px] leading-3.5 text-[var(--text-secondary)] sm:block">
                    {option.hint}
                  </span>
                ) : null}
              </span>
            </span>

            {isChoiceCards ? (
              <span
                className={`h-2 w-2 shrink-0 rounded-full transition-colors duration-150 ${
                  isActive ? 'bg-[var(--accent-primary)]' : 'border border-[var(--border-strong)] bg-transparent'
                }`}
                aria-hidden="true"
              />
            ) : option.dot ? (
              <span
                className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]"
                aria-hidden="true"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
