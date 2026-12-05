import { BookOpen, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SUBJECT_CATALOGUE } from '@/features/subjects/data/subjects';
import { getSubjectById, getTopicById } from '@/features/subjects/lib/searchSubjects';
import { LEARNING_LEVELS } from '@/features/tutor/data/tutorModes';
import type { LearningLevel, TutorContext } from '@/features/tutor/types/tutor';

interface TutorContextBarProps {
  context: TutorContext;
  onUpdateContext: (patch: Partial<TutorContext>) => void;
  onClearContext: () => void;
}

export function TutorContextBar({
  context,
  onUpdateContext,
  onClearContext,
}: TutorContextBarProps) {
  const subject = getSubjectById(context.subjectId);
  const topic = subject ? getTopicById(subject, context.topicId) : undefined;

  return (
    <Card className="space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-text">
          <BookOpen className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>
            {subject
              ? `Selected focus: ${subject.name}${topic ? ` — ${topic.name}` : ''}`
              : 'Learning context: Open exploration'}
          </span>
        </div>

        {subject ? (
          <Button variant="ghost" size="sm" onClick={onClearContext}>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear focus</span>
          </Button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <label className="space-y-1 text-[11px] font-medium text-text-muted">
          <span>Subject</span>
          <select
            aria-label="Tutor subject"
            value={context.subjectId ?? ''}
            onChange={(e) =>
              onUpdateContext({ subjectId: e.target.value || undefined, topicId: undefined })
            }
            className="w-full rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-text"
          >
            <option value="">Any subject</option>
            {SUBJECT_CATALOGUE.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-medium text-text-muted">
          <span>Topic</span>
          <select
            aria-label="Tutor topic"
            value={context.topicId ?? ''}
            disabled={!subject}
            onChange={(e) => onUpdateContext({ topicId: e.target.value || undefined })}
            className="w-full rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-text disabled:opacity-50"
          >
            <option value="">{subject ? 'Any topic in subject' : 'Select a subject first'}</option>
            {subject?.topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-[11px] font-medium text-text-muted">
          <span>Learning level</span>
          <select
            aria-label="Learning level"
            value={context.learningLevel}
            onChange={(e) => onUpdateContext({ learningLevel: e.target.value as LearningLevel })}
            className="w-full rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-text"
          >
            {LEARNING_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>
      </div>
    </Card>
  );
}
