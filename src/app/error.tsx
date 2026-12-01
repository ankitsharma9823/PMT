'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';

/** Route-level error boundary with a safe recovery action. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[60vh] place-items-center p-6 text-center">
      <div>
        <p className="label-caps">Something went wrong</p>
        <h1 className="mt-2 text-2xl font-semibold text-text">This view could not be rendered</h1>
        <p className="mt-2 text-sm text-muted">Your locally saved data has not been deleted.</p>
        <Button variant="primary" className="mt-6" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
