import { Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', label = 'Loading', className = '' }) {
  const sizeClass = size === 'sm' ? 'h-3.5 w-3.5' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <Loader2
      className={`animate-spin text-[var(--accent-primary)] ${sizeClass} ${className}`}
      aria-label={label}
      role="status"
    />
  );
}

export function SkeletonBar({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`studio-skeleton rounded-[4px] bg-[var(--bg-secondary)] ${className}`}
    />
  );
}
