import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AttemptReviewList } from '@/features/practice/components/AttemptReviewList';
import { getQuestionById } from '@/features/practice/lib/practiceHelpers';
import type { AssessmentAttempt } from '@/features/practice/types/practice';

interface AssessmentViewProps {
  attempt: AssessmentAttempt;
  onSubmitAnswer: (attemptId: string, questionId: string, selectedOptionId: string) => void;
  onExit: () => void;
}

export function AssessmentView({ attempt, onSubmitAnswer, onExit }: AssessmentViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState('');

  if (attempt.completed) {
    return (
      <div className="space-y-6">
        <Card className="space-y-2">
          <Badge tone="accent">Assessment complete</Badge>
          <h2 className="text-xl font-semibold text-text">
            Result: {attempt.correctCount} / {attempt.totalCount} correct
          </h2>
          <p className="text-sm text-text-muted">
            Score reflects only your actual submitted answers. Review each question and explanation
            below.
          </p>
          <div className="pt-2">
            <Button variant="secondary" size="sm" onClick={onExit}>
              Back to Practice &amp; Assessments
            </Button>
          </div>
        </Card>

        <AttemptReviewList answers={attempt.answers} />
      </div>
    );
  }

  const questionId = attempt.questionIds[currentIndex];
  const question = questionId ? getQuestionById(questionId) : undefined;

  if (!question) {
    return (
      <Card className="space-y-3">
        <p className="text-sm text-text-muted">Assessment question could not be loaded.</p>
        <Button variant="secondary" size="sm" onClick={onExit}>
          Exit assessment
        </Button>
      </Card>
    );
  }

  const isLast = currentIndex >= attempt.questionIds.length - 1;

  const handleSubmitAndContinue = () => {
    if (!selectedOptionId) return;
    onSubmitAnswer(attempt.id, question.id, selectedOptionId);
    setSelectedOptionId('');
    if (!isLast) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge tone="accent">
            Assessment · Question {currentIndex + 1} of {attempt.questionIds.length}
          </Badge>
          <Badge tone="neutral">{question.difficulty}</Badge>
        </div>
        <Button variant="ghost" size="sm" onClick={onExit}>
          Exit assessment
        </Button>
      </div>

      <Card className="space-y-4 p-6">
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold text-text">{question.title}</h2>
          <p className="text-sm leading-relaxed text-text">{question.prompt}</p>
        </div>

        <fieldset className="space-y-2">
          <legend className="sr-only">Assessment answer options</legend>
          {question.options.map((option) => {
            const isSelected = selectedOptionId === option.id;
            return (
              <label
                key={option.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition-colors ${
                  isSelected
                    ? 'border-accent bg-accent-soft/50 text-text'
                    : 'border-border bg-surface text-text-muted hover:text-text'
                }`}
              >
                <input
                  type="radio"
                  name={`assessment-${question.id}`}
                  value={option.id}
                  checked={isSelected}
                  onChange={() => setSelectedOptionId(option.id)}
                  className="accent-[var(--color-accent)]"
                />
                <span>{option.text}</span>
              </label>
            );
          })}
        </fieldset>

        <div className="flex justify-end">
          <Button variant="primary" disabled={!selectedOptionId} onClick={handleSubmitAndContinue}>
            <span>{isLast ? 'Submit assessment' : 'Submit & next'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
