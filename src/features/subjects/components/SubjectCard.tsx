import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { SubjectIcon } from '@/features/subjects/components/SubjectIcon';
import type { Subject } from '@/features/subjects/types/subject';

interface SubjectCardProps {
  subject: Subject;
}

export function SubjectCard({ subject }: SubjectCardProps) {
  return (
    <Card className="flex flex-col justify-between gap-4 transition-colors hover:border-accent/40">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <SubjectIcon icon={subject.icon} className="h-5 w-5" />
          </span>
          <Badge tone="neutral">{subject.category}</Badge>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-semibold tracking-tight text-text">{subject.name}</h3>
          <p className="text-sm leading-relaxed text-text-muted">{subject.description}</p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-text-muted">{subject.topics.length} starter topics</span>
        <Link
          to={`/workspace/subjects/${subject.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-accent transition-opacity hover:opacity-80"
        >
          <span>Explore topics</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
