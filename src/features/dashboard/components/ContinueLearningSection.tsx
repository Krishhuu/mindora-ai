import { ArrowRight, BookOpen, Compass, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';

export function ContinueLearningSection() {
  return (
    <section aria-labelledby="continue-learning-heading" className="flex">
      <Card className="flex flex-1 flex-col justify-between space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2 id="continue-learning-heading">Continue learning</h2>
          </div>
          <p className="text-sm leading-relaxed text-text-muted">
            No recent sessions yet. Your active topics and recent conversations will appear here
            once you begin studying.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            to="/workspace/subjects"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text transition-colors hover:bg-accent-soft hover:text-accent"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Browse subjects</span>
          </Link>
          <Link
            to="/workspace/tutor"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text transition-colors hover:bg-accent-soft hover:text-accent"
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Start a conversation</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </Card>
    </section>
  );
}
