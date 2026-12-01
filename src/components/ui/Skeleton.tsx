import { cn } from '@/lib/utils';

export interface SkeletonProps {
  className?: string;
  label?: string;
}

/** Placeholder block shown while client data hydrates. */
export function Skeleton({ className, label = 'Loading' }: SkeletonProps) {
  return (
    <div
      className={cn('animate-pulse rounded bg-surface-alt', className)}
      role="status"
      aria-label={label}
    />
  );
}
