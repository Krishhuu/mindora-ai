import { useCallback, useState } from 'react';
import { createSpaceId } from '@/features/space/lib/spaceStorage';
import { syncEvidenceToEnrolledPathways } from '@/features/practice/lib/pathwayEvidenceSync';
import { evaluateAnswer } from '@/features/practice/lib/practiceHelpers';
import {
  loadAnswerEvidence,
  loadAssessmentAttempts,
  loadPracticeSessions,
  saveAnswerEvidence,
  saveAssessmentAttempts,
  savePracticeSessions,
} from '@/features/practice/lib/practiceStorage';
import type {
  AnswerEvidence,
  AssessmentAttempt,
  PracticeDifficulty,
  PracticeQuestion,
  PracticeSessionRecord,
  SubmittedAnswer,
} from '@/features/practice/types/practice';

export function usePracticeWorkspace() {
  const [sessions, setSessions] = useState<PracticeSessionRecord[]>(() => loadPracticeSessions());
  const [assessments, setAssessments] = useState<AssessmentAttempt[]>(() =>
    loadAssessmentAttempts(),
  );
  const [evidence, setEvidence] = useState<AnswerEvidence[]>(() => loadAnswerEvidence());

  const appendEvidence = useCallback(
    (
      question: PracticeQuestion,
      selectedOptionId: string,
      isCorrect: boolean,
      attemptId: string,
      attemptKind: 'practice' | 'assessment',
      timestamp: string,
    ) => {
      const entry: AnswerEvidence = {
        id: createSpaceId('ev'),
        questionId: question.id,
        subjectId: question.subjectId,
        topicId: question.topicId,
        selectedOptionId,
        isCorrect,
        timestamp,
        attemptId,
        attemptKind,
      };
      setEvidence((prev) => {
        const next = [entry, ...prev];
        saveAnswerEvidence(next);
        syncEvidenceToEnrolledPathways(entry, next);
        return next;
      });
    },
    [],
  );

  const createPracticeSession = useCallback(
    (questions: readonly PracticeQuestion[]): PracticeSessionRecord => {
      const now = new Date().toISOString();
      const session: PracticeSessionRecord = {
        id: createSpaceId('prac'),
        questionIds: questions.map((q) => q.id),
        answers: [],
        completed: false,
        startedAt: now,
      };
      setSessions((prev) => {
        const next = [session, ...prev];
        savePracticeSessions(next);
        return next;
      });
      return session;
    },
    [],
  );

  const submitPracticeAnswer = useCallback(
    (sessionId: string, question: PracticeQuestion, selectedOptionId: string): SubmittedAnswer => {
      const now = new Date().toISOString();
      const isCorrect = evaluateAnswer(question, selectedOptionId);
      const submitted: SubmittedAnswer = {
        questionId: question.id,
        selectedOptionId,
        isCorrect,
        submittedAt: now,
      };

      setSessions((prev) => {
        const next = prev.map((session) => {
          if (session.id !== sessionId) return session;
          const alreadyAnswered = session.answers.some((a) => a.questionId === question.id);
          if (alreadyAnswered) return session;
          const nextAnswers = [...session.answers, submitted];
          const isComplete = nextAnswers.length >= session.questionIds.length;
          return {
            ...session,
            answers: nextAnswers,
            completed: isComplete,
            completedAt: isComplete ? now : undefined,
          };
        });
        savePracticeSessions(next);
        return next;
      });

      appendEvidence(question, selectedOptionId, isCorrect, sessionId, 'practice', now);
      return submitted;
    },
    [appendEvidence],
  );

  const createAssessmentAttempt = useCallback(
    (
      questions: readonly PracticeQuestion[],
      config: { subjectId?: string; topicId?: string; difficulty: PracticeDifficulty | 'All' },
    ): AssessmentAttempt => {
      const now = new Date().toISOString();
      const attempt: AssessmentAttempt = {
        id: createSpaceId('assess'),
        subjectId: config.subjectId,
        topicId: config.topicId,
        difficulty: config.difficulty,
        questionIds: questions.map((q) => q.id),
        answers: [],
        correctCount: 0,
        totalCount: questions.length,
        completed: false,
        startedAt: now,
      };
      setAssessments((prev) => {
        const next = [attempt, ...prev];
        saveAssessmentAttempts(next);
        return next;
      });
      return attempt;
    },
    [],
  );

  const submitAssessmentAnswer = useCallback(
    (attemptId: string, question: PracticeQuestion, selectedOptionId: string): SubmittedAnswer => {
      const now = new Date().toISOString();
      const isCorrect = evaluateAnswer(question, selectedOptionId);
      const submitted: SubmittedAnswer = {
        questionId: question.id,
        selectedOptionId,
        isCorrect,
        submittedAt: now,
      };

      setAssessments((prev) => {
        const next = prev.map((attempt) => {
          if (attempt.id !== attemptId) return attempt;
          const alreadyAnswered = attempt.answers.some((a) => a.questionId === question.id);
          if (alreadyAnswered) return attempt;
          const nextAnswers = [...attempt.answers, submitted];
          const isComplete = nextAnswers.length >= attempt.questionIds.length;
          return {
            ...attempt,
            answers: nextAnswers,
            correctCount: nextAnswers.filter((a) => a.isCorrect).length,
            completed: isComplete,
            completedAt: isComplete ? now : undefined,
          };
        });
        saveAssessmentAttempts(next);
        return next;
      });

      appendEvidence(question, selectedOptionId, isCorrect, attemptId, 'assessment', now);
      return submitted;
    },
    [appendEvidence],
  );

  return {
    sessions,
    assessments,
    evidence,
    createPracticeSession,
    submitPracticeAnswer,
    createAssessmentAttempt,
    submitAssessmentAnswer,
  };
}
