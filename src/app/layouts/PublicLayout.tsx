import { ArrowRight } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { OrbMark } from '@/components/OrbMark';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';

const PUBLIC_NAV_LINKS = [
  { label: 'Product', href: '#product' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'About', href: '#about' },
] as const;

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-lg text-text transition-opacity hover:opacity-90"
          >
            <OrbMark size="sm" />
            <span className="text-base font-semibold tracking-tight">Mindora AI</span>
          </Link>

          <nav aria-label="Public navigation" className="hidden items-center gap-6 md:flex">
            {PUBLIC_NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-xs font-medium text-text/80 transition-colors hover:text-accent"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-3">
            <ThemeSwitcher />
            <Link
              to="/workspace"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition-opacity hover:opacity-90"
            >
              <span>Get Started</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-surface text-text-muted">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-6 py-12 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 text-text">
              <OrbMark size="sm" />
              <span className="text-sm font-semibold tracking-tight">Mindora AI</span>
            </div>
            <p className="max-w-sm text-xs leading-relaxed">
              Learn concepts. Understand the logic. Build confidence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <a href="#product" className="transition-colors hover:text-accent">
              Product
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-accent">
              How it works
            </a>
            <a href="#about" className="transition-colors hover:text-accent">
              About
            </a>
            <Link to="/workspace/binary-search" className="transition-colors hover:text-accent">
              AI Tutor
            </Link>
            <a
              href="https://github.com/Krishhuu/mindora-ai"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-accent"
            >
              GitHub
            </a>
            <a href="mailto:hello@mindora.ai" className="transition-colors hover:text-accent">
              Contact
            </a>
          </div>
        </div>

        <div className="border-t border-border px-6 py-4 text-center text-[11px] text-text-muted/80">
          © 2026 Mindora AI. Built for deeper understanding.
        </div>
      </footer>
    </div>
  );
}
