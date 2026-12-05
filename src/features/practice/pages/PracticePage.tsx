import { ClipboardCheck, Play, Search, SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AssessmentView } from '@/features/practice/components/AssessmentView';
import { PracticeSessionView } from '@/features/practice/components/PracticeSessionView';
import { PRACTICE_DIFFICULTIES, PRACTICE_QUESTIONS } from '@/features/practice/data/questions';
import { usePracticeWorkspace } from '@/features/practice/hooks/usePracticeWorkspace';
import {
  countCorrectAnswers,
  filterPracticeQuestions,
  getQuestionById,
} from '@/features/practice/lib/practiceHelpers';
import type { PracticeDifficulty } from '@/features/practice/types/practice';
import { SUBJECT_CATALOGUE } from '@/features/subjects/data/subjects';
import { getSubjectById } from '@/features/subjects/lib/searchSubjects';

export function PracticePage() {
  const {
    sessions,
    assessments,
    evidence,
    createPracticeSession,
    submitPracticeAnswer,
    createAssessmentAttempt,
    submitAssessmentAnswer,
  } = usePracticeWorkspace();

  const [query, setQuery] = useState('');
  const [subjectId, setSubjectId] = useState('All');
  const [topicId, setTopicId] = useState('All');
  const [difficulty, setDifficulty] = useState<PracticeDifficulty | 'All'>('All');
  const [assessmentCount, setAssessmentCount] = useState<number>(3);

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeAssessmentId, setActiveAssessmentId] = useState<string | null>(null);

  const selectedSubject = subjectId !== 'All' ? getSubjectById(subjectId) : undefined;

  const filteredQuestions = useMemo(
    () =>
      filterPracticeQuestions(PRACTICE_QUESTIONS, {
        query,
        subjectId,
        topicId,
        difficulty,
      }),
    [query, subjectId, topicId, difficulty],
  );

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;
  const activeAssessment = assessments.find((a) => a.id === activeAssessmentId) ?? null;

  if (activeSession) {
    return (
      <div className="space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            Practice Session
          </h1>
          <p className="text-sm text-text-muted">
            Work through each question at your own pace and review the explanation after submitting.
          </p>
        </header>

        <PracticeSessionView
          session={activeSession}
          onSubmitAnswer={(sessionId, questionId, selectedOptionId) => {
            const q = getQuestionById(questionId)!;
            return submitPracticeAnswer(sessionId, q, selectedOptionId);
          }}
          onExit={() => setActiveSessionId(null)}
        />
      </div>
    );
  }

  if (activeAssessment) {
    return (
      <div className="space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            Assessment
          </h1>
          <p className="text-sm text-text-muted">
            Submit an answer for each question to receive your final result and full review.
          </p>
        </header>

        <AssessmentView
          attempt={activeAssessment}
          onSubmitAnswer={(attemptId, questionId, selectedOptionId) => {
            const q = getQuestionById(questionId)!;
            submitAssessmentAnswer(attemptId, q, selectedOptionId);
          }}
          onExit={() => setActiveAssessmentId(null)}
        />
      </div>
    );
  }

  const handleStartPractice = () => {
    if (filteredQuestions.length === 0) return;
    const session = createPracticeSession(filteredQuestions);
    setActiveSessionId(session.id);
  };

  const handleStartAssessment = () => {
    if (filteredQuestions.length === 0) return;
    const subset = filteredQuestions.slice(0, Math.min(assessmentCount, filteredQuestions.length));
    const attempt = createAssessmentAttempt(subset, {
      subjectId: subjectId !== 'All' ? subjectId : undefined,
      topicId: topicId !== 'All' ? topicId : undefined,
      difficulty,
    });
    setActiveAssessmentId(attempt.id);
  };

  const handleResetFilters = () => {
    setQuery('');
    setSubjectId('All');
    setTopicId('All');
    setDifficulty('All');
  };

  const completedSessions = sessions.filter((s) => s.completed);
  const completedAssessments = assessments.filter((a) => a.completed);

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">Practice</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          Practise concepts with immediate explanations, or take a focused assessment to record
          evidence of your understanding on this device.
        </p>
      </header>

      <section aria-labelledby="practice-filters-heading" className="space-y-4">
        <h2 id="practice-filters-heading" className="text-lg font-semibold text-text">
          Filter starter questions ({filteredQuestions.length} matching)
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <label htmlFor="practice-search-input" className="sr-only">
              Search practice questions
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />
            <input
              id="practice-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions..."
              className="w-full rounded-xl border border-border bg-surface-elevated py-2 pr-3 pl-10 text-sm text-text"
            />
          </div>

          <select
            aria-label="Filter by subject"
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setTopicId('All');
            }}
            className="rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
          >
            <option value="All">All subjects</option>
            {SUBJECT_CATALOGUE.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by topic"
            value={topicId}
            disabled={!selectedSubject}
            onChange={(e) => setTopicId(e.target.value)}
            className="rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text disabled:opacity-50"
          >
            <option value="All">{selectedSubject ? 'All topics' : 'Select a subject first'}</option>
            {selectedSubject?.topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as PracticeDifficulty | 'All')}
            className="rounded-xl border border-border bg-surface-elevated px-3 py-2 text-sm text-text"
          >
            <option value="All">All difficulties</option>
            {PRACTICE_DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {filteredQuestions.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-text">
                  <Play className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Practice session</span>
                </div>
                <p className="text-xs leading-relaxed text-text-muted">
                  Answer one question at a time with optional hints and immediate explanations after
                  each submission.
                </p>
              </div>
              <div>
                <Button variant="primary" size="sm" onClick={handleStartPractice}>
                  Start practice ({filteredQuestions.length}{' '}
                  {filteredQuestions.length === 1 ? 'question' : 'questions'})
                </Button>
              </div>
            </Card>

            <Card className="flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-text">
                  <ClipboardCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Assessment mode</span>
                </div>
                <p className="text-xs leading-relaxed text-text-muted">
                  Complete a set of questions without mid-test hints or reveals, then review your
                  actual score and explanations.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Assessment question count"
                  value={assessmentCount}
                  onChange={(e) => setAssessmentCount(Number(e.target.value))}
                  className="rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-text"
                >
                  <option value={3}>3 questions</option>
                  <option value={5}>5 questions</option>
                  <option value={filteredQuestions.length}>
                    All matching ({filteredQuestions.length})
                  </option>
                </select>
                <Button variant="secondary" size="sm" onClick={handleStartAssessment}>
                  Start assessment
                </Button>
              </div>
            </Card>
          </div>
        ) : (
          <Card className="flex flex-col items-start gap-3 py-6">
            <div className="flex items-center gap-2 text-sm font-medium text-text">
              <SearchX className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>No matching questions</span>
            </div>
            <p className="text-sm text-text-muted">
              No starter questions matched your current filters.
            </p>
            <Button variant="secondary" size="sm" onClick={handleResetFilters}>
              Reset filters
            </Button>
          </Card>
        )}
      </section>

      <section aria-labelledby="practice-history-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="practice-history-heading" className="text-lg font-semibold text-text">
            Recorded activity &amp; evidence (Local device)
          </h2>
          <Badge tone="neutral">{evidence.length} submitted answers</Badge>
        </div>

        {completedSessions.length === 0 && completedAssessments.length === 0 ? (
          <Card className="py-5">
            <p className="text-sm text-text-muted">
              No completed practice sessions or assessments yet. Only submitted answers create
              learning evidence.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {completedSessions.slice(0, 4).map((session) => (
              <Card key={session.id} className="flex items-center justify-between gap-2 p-4">
                <div>
                  <div className="text-sm font-medium text-text">Practice session</div>
                  <div className="text-xs text-text-muted">
                    {countCorrectAnswers(session.answers)} / {session.questionIds.length} correct
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setActiveSessionId(session.id)}>
                  Review
                </Button>
              </Card>
            ))}

            {completedAssessments.slice(0, 4).map((attempt) => (
              <Card key={attempt.id} className="flex items-center justify-between gap-2 p-4">
                <div>
                  <div className="text-sm font-medium text-text">Assessment</div>
                  <div className="text-xs text-text-muted">
                    {attempt.correctCount} / {attempt.totalCount} correct
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setActiveAssessmentId(attempt.id)}>
                  Review
                </Button>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
