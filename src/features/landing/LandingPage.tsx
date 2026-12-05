import { ArrowRight, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { OrbMark } from '@/components/OrbMark';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export function LandingPage() {
  return (
    <div className="flex flex-1 flex-col justify-center gap-8">
      <section className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
        <OrbMark size="lg" />
        <div className="space-y-3">
          <Badge tone="accent">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Public experience placeholder</span>
          </Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            Mindora AI
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
            An adaptive, multimodal learning companion for school and university students. Combining
            guided AI tutoring with a structured study workspace.
          </p>
          <div className="pt-1">
            <Link
              to="/workspace"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              <span>Enter Student Workspace</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <Card className="max-w-2xl space-y-2">
        <h2 className="text-sm font-medium text-text">Phase 1, Task 1 — Route Placeholder</h2>
        <p className="text-xs leading-relaxed text-text-muted">
          This public landing route (<code className="font-mono text-text">/</code>) is kept
          separate from the student workspace (
          <code className="font-mono text-text">/workspace</code>
          ). Full landing content will be designed in a later task.
        </p>
      </Card>
    </div>
  );
}
