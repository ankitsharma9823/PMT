import { Skeleton } from '@/components/ui/Skeleton';

/** First-paint placeholder while the persisted store hydrates. */
export function AppSkeleton() {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-56 border-r border-border bg-surface p-4 md:block">
        <Skeleton className="mb-8 h-7 w-32" />
        <div className="space-y-3">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
      <div className="flex-1 p-6">
        <Skeleton className="mb-2 h-8 w-56" />
        <Skeleton className="mb-8 h-4 w-80" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="mt-6 h-64" />
      </div>
    </div>
  );
}
