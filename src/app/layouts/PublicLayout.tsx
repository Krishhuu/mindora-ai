import { ArrowRight } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { OrbMark } from '@/components/OrbMark';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <header className="border-b border-border bg-surface/60 backdrop-blur-xs">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg text-text transition-opacity hover:opacity-90"
          >
            <OrbMark size="sm" />
            <span className="text-base font-semibold tracking-tight">Mindora AI</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <nav aria-label="Public navigation">
              <Link
                to="/workspace"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-elevated px-3.5 py-2 text-xs font-medium text-text transition-colors hover:bg-surface"
              >
                <span>Open Workspace</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </nav>
            <ThemeSwitcher />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-12">
        <Outlet />
      </main>

      <footer className="border-t border-border py-5 text-center text-xs text-text-muted">
        Mindora AI — Adaptive, multimodal learning platform
      </footer>
    </div>
  );
}
