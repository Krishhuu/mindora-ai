import { ArrowLeft, Award, Clock, Compass, ShieldAlert } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MilestoneTimeline } from '@/features/pathways/components/MilestoneTimeline';
import { usePathwayProgress } from '@/features/pathways/hooks/usePathwayProgress';
import { computePathwayReadiness, getPathwayById } from '@/features/pathways/lib/pathwayHelpers';

export function PathwayDetailPage() {
  const { pathwayId } = useParams<{ pathwayId: string }>();
  const pathway = getPathwayById(pathwayId);
  const { getRecord, startPathway, leavePathway } = usePathwayProgress();

  if (!pathway) {
    return (
      <div className="space-y-4">
        <Link
          to="/workspace/pathways"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Readiness Pathways</span>
        </Link>

        <Card className="space-y-2">
          <h1 className="text-xl font-semibold text-text">Pathway not found</h1>
          <p className="text-sm text-text-muted">
            The requested readiness pathway does not exist in the starter catalogue.
          </p>
        </Card>
      </div>
    );
  }

  const record = getRecord(pathway.id);
  const isEnrolled = Boolean(record?.enrolled);
  const readiness = computePathwayReadiness(pathway, record);
  const evidenceCount = record?.evidenceCount ?? 0;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link
          to="/workspace/pathways"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Readiness Pathways</span>
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{pathway.category}</Badge>
              <Badge tone="neutral">{pathway.difficulty}</Badge>
              <Badge tone={readiness === 'Not started' ? 'neutral' : 'accent'}>{readiness}</Badge>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
              {pathway.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
              {pathway.description}
            </p>
          </div>

          <div className="shrink-0">
            {isEnrolled ? (
              <Button variant="secondary" onClick={() => leavePathway(pathway.id)}>
                Pause pathway
              </Button>
            ) : (
              <Button variant="primary" onClick={() => startPathway(pathway.id)}>
                Start pathway
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2>Goal &amp; Audience</h2>
          </div>
          <p className="text-sm leading-relaxed text-text-muted">{pathway.learningGoal}</p>
          <div className="space-y-1 border-t border-border pt-3 text-xs text-text-muted">
            <div>
              <strong className="font-medium text-text">Target audience:</strong>{' '}
              {pathway.targetAudience}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>
                <strong className="font-medium text-text">Duration:</strong>{' '}
                {pathway.estimatedDuration}
              </span>
            </div>
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <ShieldAlert className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2>Evidence &amp; Readiness (Local-device progress)</h2>
          </div>
          <p className="text-xs leading-relaxed text-text-muted">
            Recorded practice evidence: <strong className="text-text">{evidenceCount}</strong>{' '}
            assessments.
          </p>
          <p className="text-xs leading-relaxed text-text-muted">
            No assessment evidence has been recorded yet. Opening a pathway or reading topics does
            not increase readiness—progress updates only when practice and assessment evidence is
            captured in upcoming phases.
          </p>
        </Card>
      </div>

      <Card className="space-y-3">
        <h2 className="text-sm font-medium text-text">Prerequisites</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-text-muted">
          {pathway.prerequisites.map((prereq) => (
            <li key={prereq}>{prereq}</li>
          ))}
        </ul>
      </Card>

      <section aria-labelledby="milestones-heading" className="space-y-4">
        <h2 id="milestones-heading" className="text-lg font-semibold tracking-tight text-text">
          Ordered milestones ({pathway.milestones.length})
        </h2>
        <MilestoneTimeline milestones={pathway.milestones} progressRecord={record} />
      </section>

      <Card className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-text">
          <Award className="h-4 w-4 text-accent" aria-hidden="true" />
          <h2>Readiness assessment criteria</h2>
        </div>
        <ul className="list-disc space-y-1 pl-5 text-sm text-text-muted">
          {pathway.readinessCriteria.map((criterion) => (
            <li key={criterion}>{criterion}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
