import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';

export function NotFoundPage() {
  return (
    <div className="flex flex-1 flex-col items-start justify-center gap-4">
      <Badge tone="neutral">
        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
        <span>404 — Page not found</span>
      </Badge>
      <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
        This route does not exist
      </h1>
      <p className="max-w-lg text-sm leading-relaxed text-text-muted">
        The page you requested could not be found. You can return to the public home page or open
        the student workspace.
      </p>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center rounded-xl border border-border bg-surface-elevated px-4 py-2 text-sm font-medium text-text transition-colors hover:bg-surface"
        >
          Go to Home
        </Link>
        <Link
          to="/workspace"
          className="inline-flex items-center rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
        >
          Open Workspace
        </Link>
      </div>
    </div>
  );
}
