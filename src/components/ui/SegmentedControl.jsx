import { useRef } from 'react';
import { Check } from 'lucide-react';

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
      role="tablist"
      aria-label={ariaLabel}
      className={
        isChoiceCards
          ? `grid grid-cols-2 gap-2.5 ${className}`
          : `grid h-[44px] grid-cols-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1 ${className}`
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
            role="tab"
            disabled={disabled}
            tabIndex={isActive ? 0 : -1}
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={
              isChoiceCards
                ? `flex h-[50px] items-center justify-between gap-2.5 rounded-[8px] border px-3.5 text-left transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-55 ${
                    isActive
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-light)] text-[var(--text-primary)] shadow-[inset_0_0_0_1px_var(--accent-primary)]'
                      : 'border-[var(--border-strong)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                  }`
                : `inline-flex items-center justify-center gap-2 rounded-[7px] border text-[13px] font-medium leading-none transition-colors duration-150 ${
                    isActive
                      ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(32,34,31,0.06)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`
            }
          >
            <span className="flex min-w-0 items-center gap-2.5">
              {Icon ? (
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-secondary)]'
                  }`}
                  aria-hidden="true"
                />
              ) : null}
              <span
                className={`truncate text-[14px] ${
                  isActive ? 'font-semibold text-[var(--text-primary)]' : 'font-medium'
                }`}
              >
                {option.label}
              </span>
            </span>

            {isChoiceCards ? (
              <span
                className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition-colors duration-150 ${
                  isActive
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
                }`}
                aria-hidden="true"
              >
                {isActive ? <Check className="h-3 w-3 stroke-[2.75]" /> : null}
              </span>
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
