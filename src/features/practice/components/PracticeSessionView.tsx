import { ArrowRight, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AttemptReviewList } from '@/features/practice/components/AttemptReviewList';
import { countCorrectAnswers, getQuestionById } from '@/features/practice/lib/practiceHelpers';
import { saveQuestionExplanationAsNote } from '@/features/practice/lib/practiceLearningSpaceBridge';
import type { PracticeSessionRecord, SubmittedAnswer } from '@/features/practice/types/practice';
import { getSubjectById, getTopicById } from '@/features/subjects/lib/searchSubjects';

interface PracticeSessionViewProps {
  session: PracticeSessionRecord;
  onSubmitAnswer: (
    sessionId: string,
    questionId: string,
    selectedOptionId: string,
  ) => SubmittedAnswer;
  onExit: () => void;
}

export function PracticeSessionView({ session, onSubmitAnswer, onExit }: PracticeSessionViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [showHint, setShowHint] = useState(false);
  const [noteNotice, setNoteNotice] = useState<string | null>(null);
  const [viewingSummary, setViewingSummary] = useState(session.completed);

  if (viewingSummary) {
    const correctCount = countCorrectAnswers(session.answers);
    return (
      <div className="space-y-6">
        <Card className="space-y-2">
          <Badge tone="accent">Practice session complete</Badge>
          <h2 className="text-xl font-semibold text-text">
            {correctCount} of {session.questionIds.length} answered correctly
          </h2>
          <p className="text-sm text-text-muted">
            Review each question and explanation below. Submitted answers have been recorded as
            local practice evidence.
          </p>
          <div className="pt-2">
            <Button variant="secondary" size="sm" onClick={onExit}>
              Back to Practice
            </Button>
          </div>
        </Card>

        <AttemptReviewList answers={session.answers} />
      </div>
    );
  }

  const currentQuestionId = session.questionIds[currentIndex];
  const question = currentQuestionId ? getQuestionById(currentQuestionId) : undefined;
  const submittedAnswer = session.answers.find((a) => a.questionId === currentQuestionId);

  if (!question) {
    return (
      <Card className="space-y-3">
        <p className="text-sm text-text-muted">Question could not be loaded.</p>
        <Button variant="secondary" size="sm" onClick={onExit}>
          Back to Practice
        </Button>
      </Card>
    );
  }

  const subject = getSubjectById(question.subjectId);
  const topic = subject ? getTopicById(subject, question.topicId) : undefined;
  const isLastQuestion = currentIndex >= session.questionIds.length - 1;

  const handleSubmit = () => {
    if (!selectedOptionId || submittedAnswer) return;
    onSubmitAnswer(session.id, question.id, selectedOptionId);
  };

  const handleNext = () => {
    if (isLastQuestion) {
      setViewingSummary(true);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedOptionId('');
    setShowHint(false);
    setNoteNotice(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">
            Question {currentIndex + 1} of {session.questionIds.length}
          </Badge>
          <Badge tone="neutral">{question.difficulty}</Badge>
          {subject ? (
            <span className="text-xs text-text-muted">
              {subject.name}
              {topic ? ` · ${topic.name}` : ''}
            </span>
          ) : null}
        </div>
        <Button variant="ghost" size="sm" onClick={onExit}>
          Exit practice
        </Button>
      </div>

      <Card className="space-y-4 p-6">
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold text-text">{question.title}</h2>
          <p className="text-sm leading-relaxed text-text">{question.prompt}</p>
        </div>

        {question.hint ? (
          <div>
            <Button variant="ghost" size="sm" onClick={() => setShowHint((prev) => !prev)}>
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showHint ? 'Hide hint' : 'Show hint'}</span>
            </Button>
            {showHint ? (
              <p className="mt-2 rounded-xl border border-border bg-surface p-3 text-xs text-text-muted">
                {question.hint}
              </p>
            ) : null}
          </div>
        ) : null}

        <fieldset className="space-y-2" disabled={Boolean(submittedAnswer)}>
          <legend className="sr-only">Answer options</legend>
          {question.options.map((option) => {
            const isSelected =
              (submittedAnswer?.selectedOptionId ?? selectedOptionId) === option.id;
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
                  name={`question-${question.id}`}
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

        {submittedAnswer ? (
          <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-text">
              {submittedAnswer.isCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Correct</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Incorrect</span>
                </>
              )}
            </div>
            <p className="text-sm leading-relaxed text-text-muted">{question.explanation}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const note = saveQuestionExplanationAsNote(question);
                  setNoteNotice(`Saved "${note.title}" to My Notes.`);
                }}
              >
                Save explanation as note
              </Button>
              <Button variant="primary" size="sm" onClick={handleNext}>
                <span>{isLastQuestion ? 'Finish session' : 'Next question'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
            {noteNotice ? (
              <p role="status" className="text-xs text-accent">
                {noteNotice}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="flex justify-end">
            <Button variant="primary" disabled={!selectedOptionId} onClick={handleSubmit}>
              Submit answer
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
