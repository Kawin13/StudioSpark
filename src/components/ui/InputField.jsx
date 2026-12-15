import { useId } from 'react';
import { ChevronDown } from 'lucide-react';

const CONTROL_BASE =
  'w-full rounded-[4px] bg-[var(--bg-input)] border text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-150 focus:outline-none focus:bg-[var(--bg-surface)] focus:border-[var(--accent-primary)] focus:shadow-[var(--focus-ring-shadow)] disabled:cursor-not-allowed disabled:bg-[var(--bg-secondary)] disabled:text-[var(--text-disabled)]';

function FieldShell({
  id,
  label,
  required = false,
  optionalLabel = false,
  error = '',
  helperText = '',
  counter = '',
  children,
}) {
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[13px] font-medium leading-5 text-[var(--text-primary)] sm:text-[13.5px]"
        >
          {label}
          {required ? (
            <span className="ml-0.5 text-[var(--accent-primary)]" aria-hidden="true">
              *
            </span>
          ) : null}
          {optionalLabel ? (
            <span className="studio-mono ml-2 text-[11.5px] font-normal text-[var(--text-muted)]">
              Optional
            </span>
          ) : null}
        </label>
        {counter ? (
          <span className="studio-mono text-[11.5px] leading-4 text-[var(--text-muted)]">
            {counter}
          </span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p id={errorId} className="text-[12.5px] leading-[18px] text-[var(--status-error)]" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-[12.5px] leading-[18px] text-[var(--text-secondary)]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export function InputField({
  label,
  required = false,
  optionalLabel = false,
  error = '',
  helperText = '',
  maxLength,
  value = '',
  showCounter = false,
  className = '',
  ...props
}) {
  const id = useId();
  const counter = showCounter && maxLength ? `${value.length}/${maxLength}` : '';
  const describedBy = error ? `${id}-error` : helperText ? `${id}-helper` : undefined;

  return (
    <FieldShell
      id={id}
      label={label}
      required={required}
      optionalLabel={optionalLabel}
      error={error}
      helperText={helperText}
      counter={counter}
    >
      <input
        id={id}
        value={value}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`${CONTROL_BASE} h-[44px] px-3.5 leading-5 ${
          error
            ? 'border-[var(--status-error)]'
            : 'border-[var(--border-strong)] hover:border-[var(--text-secondary)]'
        } ${className}`}
        {...props}
      />
    </FieldShell>
  );
}

export function SelectField({
  label,
  required = false,
  optionalLabel = false,
  error = '',
  helperText = '',
  placeholder = 'Select an option',
  value = '',
  children,
  className = '',
  ...props
}) {
  const id = useId();
  const describedBy = error ? `${id}-error` : helperText ? `${id}-helper` : undefined;

  return (
    <FieldShell
      id={id}
      label={label}
      required={required}
      optionalLabel={optionalLabel}
      error={error}
      helperText={helperText}
    >
      <div className="relative">
        <select
          id={id}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${CONTROL_BASE} h-[44px] appearance-none pl-3.5 pr-9 leading-5 ${
            value ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
          } ${
            error
              ? 'border-[var(--status-error)]'
              : 'border-[var(--border-strong)] hover:border-[var(--text-secondary)]'
          } ${className}`}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
          aria-hidden="true"
        />
      </div>
    </FieldShell>
  );
}

export function TextareaField({
  label,
  required = false,
  optionalLabel = false,
  error = '',
  helperText = '',
  maxLength,
  value = '',
  showCounter = false,
  rows = 3,
  className = '',
  ...props
}) {
  const id = useId();
  const counter = showCounter && maxLength ? `${value.length}/${maxLength}` : '';
  const describedBy = error ? `${id}-error` : helperText ? `${id}-helper` : undefined;

  return (
    <FieldShell
      id={id}
      label={label}
      required={required}
      optionalLabel={optionalLabel}
      error={error}
      helperText={helperText}
      counter={counter}
    >
      <textarea
        id={id}
        rows={rows}
        value={value}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`${CONTROL_BASE} min-h-[96px] resize-y px-3.5 py-2.5 leading-[1.6] ${
          error
            ? 'border-[var(--status-error)]'
            : 'border-[var(--border-strong)] hover:border-[var(--text-secondary)]'
        } ${className}`}
        {...props}
      />
    </FieldShell>
  );
}
