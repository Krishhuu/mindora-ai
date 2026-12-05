import { CheckCircle2, FileText, ListChecks, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getQuestionById } from '@/features/practice/lib/practiceHelpers';
import {
  addQuestionToRevisionSpace,
  saveQuestionExplanationAsNote,
} from '@/features/practice/lib/practiceLearningSpaceBridge';
import type { SubmittedAnswer } from '@/features/practice/types/practice';

interface AttemptReviewListProps {
  answers: readonly SubmittedAnswer[];
}

export function AttemptReviewList({ answers }: AttemptReviewListProps) {
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {notice ? (
        <p role="status" className="text-xs font-medium text-accent">
          {notice}
        </p>
      ) : null}

      <ul className="space-y-3" aria-label="Submitted answers review">
        {answers.map((answer) => {
          const question = getQuestionById(answer.questionId);
          if (!question) return null;

          const selectedOption = question.options.find((o) => o.id === answer.selectedOptionId);
          const correctOption = question.options.find((o) => o.id === question.correctOptionId);

          return (
            <li key={answer.questionId}>
              <Card className="space-y-2.5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-text">{question.title}</h3>
                  <Badge tone={answer.isCorrect ? 'accent' : 'neutral'}>
                    {answer.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Incorrect</span>
                      </>
                    )}
                  </Badge>
                </div>

                <p className="text-sm text-text-muted">{question.prompt}</p>

                <div className="space-y-1 text-xs">
                  <div>
                    <strong className="text-text">Your answer:</strong>{' '}
                    <span className="text-text-muted">{selectedOption?.text ?? '—'}</span>
                  </div>
                  {!answer.isCorrect ? (
                    <div>
                      <strong className="text-text">Correct answer:</strong>{' '}
                      <span className="text-text-muted">{correctOption?.text ?? '—'}</span>
                    </div>
                  ) : null}
                  <div className="pt-1 text-text-muted">
                    <strong className="text-text">Explanation:</strong> {question.explanation}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border pt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const note = saveQuestionExplanationAsNote(question);
                      setNotice(`Saved "${note.title}" to My Notes.`);
                    }}
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save explanation as note</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const res = addQuestionToRevisionSpace(question);
                      setNotice(`Added "${res.noteTitle}" to ${res.listName}.`);
                    }}
                  >
                    <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add to revision list</span>
                  </Button>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
