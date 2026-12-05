import { ArrowRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';

export function ExploreSubjectsSection() {
  return (
    <section aria-labelledby="explore-subjects-heading" className="flex">
      <Card className="flex flex-1 flex-col justify-between space-y-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <BookOpen className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2 id="explore-subjects-heading">Explore subjects</h2>
          </div>
          <p className="text-sm leading-relaxed text-text-muted">
            Follow a structured school or university curriculum, or explore any topic independently
            at your own pace without being locked into a fixed course.
          </p>
        </div>

        <div className="pt-1">
          <Link
            to="/workspace/subjects"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text transition-colors hover:bg-accent-soft hover:text-accent"
          >
            <span>Explore subjects</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </Card>
    </section>
  );
}
