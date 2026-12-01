import Link from 'next/link';
import { Button } from '@/components/ui/Button';

/** Route fallback for unknown URLs. */
export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center p-6 text-center">
      <div>
        <p className="label-caps">404 · Off the board</p>
        <h1 className="mt-2 text-3xl font-semibold text-text">We couldn’t find that page</h1>
        <p className="mt-2 text-sm text-muted">The project or task may have been deleted.</p>
        <Link href="/" className="mt-6 inline-block">
          <Button variant="primary">Back to overview</Button>
        </Link>
      </div>
    </div>
  );
}
