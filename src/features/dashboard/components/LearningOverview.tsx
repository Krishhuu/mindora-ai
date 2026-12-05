import { ArrowRight, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';

export function LearningOverview() {
  return (
    <section aria-labelledby="learning-overview-heading">
      <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <TrendingUp className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2 id="learning-overview-heading">Learning overview</h2>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-text-muted">
            No learning evidence recorded yet. As you study topics and complete practice exercises,
            Mindora will summarise demonstrated understanding and helpful next steps here.
          </p>
        </div>

        <div className="shrink-0">
          <Link
            to="/workspace/progress"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text transition-colors hover:bg-accent-soft hover:text-accent"
          >
            <span>View progress</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </Card>
    </section>
  );
}
