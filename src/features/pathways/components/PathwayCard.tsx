import { ArrowRight, Clock, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import type { ReadinessPathway, ReadinessState } from '@/features/pathways/types/pathway';

interface PathwayCardProps {
  pathway: ReadinessPathway;
  readiness: ReadinessState;
}

export function PathwayCard({ pathway, readiness }: PathwayCardProps) {
  return (
    <Card className="flex flex-col justify-between gap-4 transition-colors hover:border-accent/40">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="neutral">{pathway.category}</Badge>
            <Badge tone="neutral">{pathway.difficulty}</Badge>
          </div>
          <Badge tone={readiness === 'Not started' ? 'neutral' : 'accent'}>{readiness}</Badge>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-semibold tracking-tight text-text">{pathway.title}</h2>
          <p className="text-sm leading-relaxed text-text-muted">{pathway.description}</p>
        </div>

        <p className="text-xs leading-relaxed text-text-muted">
          <strong className="font-medium text-text">Goal:</strong> {pathway.learningGoal}
        </p>
      </div>

      <div className="space-y-3 border-t border-border pt-3">
        <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>{pathway.estimatedDuration}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>{pathway.milestones.length} milestones</span>
          </span>
        </div>

        <Link
          to={`/workspace/pathways/${pathway.id}`}
          className="inline-flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent"
        >
          <span>{readiness === 'Not started' ? 'Explore pathway' : 'Continue pathway'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
