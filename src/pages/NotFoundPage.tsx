import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-sm font-semibold text-[var(--accent)]">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)]">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-[var(--text-muted)]">
        The page you requested does not exist or has been moved.
      </p>
      <Button asChild variant="outline" className="mt-6">
        <Link to="/">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return Home</span>
        </Link>
      </Button>
    </div>
  );
}
