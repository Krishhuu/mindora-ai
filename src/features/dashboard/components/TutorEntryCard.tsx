import { ArrowRight, Image, MessageSquare, Mic } from 'lucide-react';
import { Link } from 'react-router-dom';
import { OrbMark } from '@/components/OrbMark';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

const INTERACTION_MODES = [
  { label: 'Text dialogue', icon: MessageSquare },
  { label: 'Voice (planned)', icon: Mic },
  { label: 'Image questions (planned)', icon: Image },
] as const;

export function TutorEntryCard() {
  return (
    <section aria-labelledby="tutor-entry-heading">
      <Card className="p-6 sm:p-7">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <OrbMark size="lg" />
            <div className="space-y-2.5">
              <div className="space-y-1">
                <h2
                  id="tutor-entry-heading"
                  className="text-lg font-semibold tracking-tight text-text sm:text-xl"
                >
                  Learn through conversation
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-text-muted">
                  Ask questions, work through tricky ideas step by step, and get explanations
                  adapted to how you think—designed for text now, with voice and image interaction
                  ahead.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-0.5">
                {INTERACTION_MODES.map(({ label, icon: Icon }) => (
                  <Badge key={label} tone="neutral">
                    <Icon className="h-3 w-3" aria-hidden="true" />
                    <span>{label}</span>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              to="/workspace/binary-search"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              <span>Try Binary Search Demo</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/workspace/tutor"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text transition-colors hover:bg-accent-soft hover:text-accent"
            >
              <span>Open AI Tutor</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Card>
    </section>
  );
}
