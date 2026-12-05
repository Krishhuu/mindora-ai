import { ArrowLeft, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { OrbMark } from '@/components/OrbMark';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { WorkspaceNav } from '@/components/navigation/WorkspaceNav';

export function WorkspaceLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="flex min-h-screen bg-bg text-text">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface/50 md:flex">
        <div className="flex h-16 items-center gap-3 border-b border-border px-5">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-lg text-text transition-opacity hover:opacity-90"
          >
            <OrbMark size="sm" />
            <span className="text-base font-semibold tracking-tight">Mindora AI</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <WorkspaceNav />
        </div>

        <div className="border-t border-border p-3">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-text-muted transition-colors hover:bg-surface-elevated hover:text-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-border bg-surface/40 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-workspace-nav"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex items-center justify-center rounded-xl border border-border bg-surface-elevated p-2 text-text transition-colors hover:bg-surface md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <span className="text-sm font-medium text-text-muted">Student Workspace</span>
          </div>

          <ThemeSwitcher />
        </header>

        {/* Mobile Collapsible Navigation */}
        {mobileMenuOpen ? (
          <div
            id="mobile-workspace-nav"
            className="border-b border-border bg-surface px-4 py-3 md:hidden"
          >
            <WorkspaceNav onNavigate={() => setMobileMenuOpen(false)} />
            <div className="mt-3 border-t border-border pt-3">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-text-muted transition-colors hover:bg-surface-elevated hover:text-text"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
            </div>
          </div>
        ) : null}

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
