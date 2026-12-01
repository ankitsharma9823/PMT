import { cn } from '@/lib/utils';

export interface ProgressBarProps {
  value: number;
  label: string;
  className?: string;
}

/** Accessible progress indicator with a text value. */
export function ProgressBar({ value, label, className }: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div
        className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-alt"
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="w-9 shrink-0 text-right text-xs font-semibold text-muted">{percent}%</span>
    </div>
  );
}
