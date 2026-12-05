import { CheckSquare } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { getTopicReadiness } from '@/features/pathways/lib/pathwayHelpers';
import type { PathwayMilestone, PathwayProgressRecord } from '@/features/pathways/types/pathway';

interface MilestoneTimelineProps {
  milestones: readonly PathwayMilestone[];
  progressRecord: PathwayProgressRecord | undefined;
}

export function MilestoneTimeline({ milestones, progressRecord }: MilestoneTimelineProps) {
  return (
    <ol className="space-y-4" aria-label="Ordered milestone timeline">
      {milestones.map((milestone) => (
        <li key={milestone.id}>
          <Card className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                    {milestone.order}
                  </span>
                  <h3 className="text-base font-semibold tracking-tight text-text">
                    {milestone.title}
                  </h3>
                </div>
                <p className="text-sm text-text-muted">{milestone.description}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold tracking-wide text-text-muted uppercase">
                Topics
              </h4>
              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {milestone.topics.map((topic) => {
                  const topicState = getTopicReadiness(progressRecord, topic.id);
                  return (
                    <li
                      key={topic.id}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-border bg-surface p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium text-text">{topic.title}</span>
                        <Badge tone={topicState === 'Demonstrated' ? 'accent' : 'neutral'}>
                          {topicState}
                        </Badge>
                      </div>
                      <p className="text-xs leading-relaxed text-text-muted">{topic.summary}</p>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="space-y-2 border-t border-border pt-3">
              <h4 className="text-xs font-semibold tracking-wide text-text-muted uppercase">
                Suggested practice activities
              </h4>
              <ul className="space-y-1.5">
                {milestone.practiceActivities.map((activity) => (
                  <li
                    key={activity}
                    className="flex items-start gap-2 text-xs leading-relaxed text-text-muted"
                  >
                    <CheckSquare
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{activity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </li>
      ))}
    </ol>
  );
}
