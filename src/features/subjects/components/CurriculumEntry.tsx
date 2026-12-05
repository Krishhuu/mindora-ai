import { ChevronRight, GraduationCap } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

const HIERARCHY_STEPS = [
  'Education level',
  'Curriculum',
  'Class / Course',
  'Subject',
  'Topic',
] as const;

export function CurriculumEntry() {
  return (
    <section aria-labelledby="curriculum-entry-heading">
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <GraduationCap className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2 id="curriculum-entry-heading">Curriculum-based learning</h2>
          </div>
          <Badge tone="neutral">Not yet configured</Badge>
        </div>

        <p className="text-sm leading-relaxed text-text-muted">
          Mindora will support structured curricula alongside independent study. Official education
          boards and course mappings are not yet configured—explore any subject or topic freely
          below in the meantime.
        </p>

        <div
          aria-label="Planned curriculum hierarchy"
          className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-text-muted"
        >
          {HIERARCHY_STEPS.map((step, index) => (
            <span key={step} className="inline-flex items-center gap-1.5">
              <span className="rounded-lg border border-border bg-surface px-2.5 py-1 text-text">
                {step}
              </span>
              {index < HIERARCHY_STEPS.length - 1 ? (
                <ChevronRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
              ) : null}
            </span>
          ))}
        </div>
      </Card>
    </section>
  );
}
