import { PRACTICE_QUESTIONS } from '@/features/practice/data/questions';
import { getSubjectById, getTopicById } from '@/features/subjects/lib/searchSubjects';
import type {
  AnswerEvidence,
  AssessmentAttempt,
  PracticeDifficulty,
  PracticeSessionRecord,
  SubmittedAnswer,
} from '@/features/practice/types/practice';

export const PRACTICE_STORAGE_KEYS = {
  sessions: 'mindora-practice-sessions',
  assessments: 'mindora-assessment-attempts',
  evidence: 'mindora-answer-evidence',
} as const;

const QUESTION_MAP = new Map(PRACTICE_QUESTIONS.map((q) => [q.id, q]));

const VALID_DIFFICULTIES: ReadonlySet<PracticeDifficulty | 'All'> = new Set([
  'All',
  'Foundational',
  'Intermediate',
  'Advanced',
]);

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function readJsonArray(key: string): unknown[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonArray(key: string, data: readonly unknown[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions).
  }
}

function sanitizeAnswers(raw: unknown): SubmittedAnswer[] {
  if (!Array.isArray(raw)) return [];
  const answers: SubmittedAnswer[] = [];
  for (const item of raw) {
    if (!isObjectRecord(item)) continue;
    if (
      !isNonEmptyString(item.questionId) ||
      !QUESTION_MAP.has(item.questionId) ||
      !isNonEmptyString(item.selectedOptionId) ||
      typeof item.isCorrect !== 'boolean' ||
      !isNonEmptyString(item.submittedAt)
    ) {
      continue;
    }
    const question = QUESTION_MAP.get(item.questionId)!;
    if (!question.options.some((opt) => opt.id === item.selectedOptionId)) {
      continue;
    }
    answers.push({
      questionId: item.questionId,
      selectedOptionId: item.selectedOptionId,
      isCorrect: item.isCorrect,
      submittedAt: item.submittedAt,
    });
  }
  return answers;
}

function sanitizeQuestionIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const ids: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && QUESTION_MAP.has(item) && !ids.includes(item)) {
      ids.push(item);
    }
  }
  return ids;
}

export function loadPracticeSessions(): PracticeSessionRecord[] {
  const raw = readJsonArray(PRACTICE_STORAGE_KEYS.sessions);
  const sessions: PracticeSessionRecord[] = [];
  for (const item of raw) {
    if (!isObjectRecord(item)) continue;
    if (
      !isNonEmptyString(item.id) ||
      typeof item.completed !== 'boolean' ||
      !isNonEmptyString(item.startedAt)
    ) {
      continue;
    }
    const questionIds = sanitizeQuestionIds(item.questionIds);
    if (questionIds.length === 0) continue;

    sessions.push({
      id: item.id,
      questionIds,
      answers: sanitizeAnswers(item.answers),
      completed: item.completed,
      startedAt: item.startedAt,
      completedAt: typeof item.completedAt === 'string' ? item.completedAt : undefined,
    });
  }
  return sessions;
}

export function savePracticeSessions(sessions: readonly PracticeSessionRecord[]): void {
  writeJsonArray(PRACTICE_STORAGE_KEYS.sessions, sessions);
}

export function loadAssessmentAttempts(): AssessmentAttempt[] {
  const raw = readJsonArray(PRACTICE_STORAGE_KEYS.assessments);
  const attempts: AssessmentAttempt[] = [];
  for (const item of raw) {
    if (!isObjectRecord(item)) continue;
    if (
      !isNonEmptyString(item.id) ||
      typeof item.completed !== 'boolean' ||
      !isNonEmptyString(item.startedAt)
    ) {
      continue;
    }
    const questionIds = sanitizeQuestionIds(item.questionIds);
    if (questionIds.length === 0) continue;

    const answers = sanitizeAnswers(item.answers);
    const subject = typeof item.subjectId === 'string' ? getSubjectById(item.subjectId) : undefined;
    const topic =
      subject && typeof item.topicId === 'string' ? getTopicById(subject, item.topicId) : undefined;
    const difficulty =
      typeof item.difficulty === 'string' &&
      VALID_DIFFICULTIES.has(item.difficulty as PracticeDifficulty | 'All')
        ? (item.difficulty as PracticeDifficulty | 'All')
        : 'All';

    attempts.push({
      id: item.id,
      subjectId: subject?.id,
      topicId: topic?.id,
      difficulty,
      questionIds,
      answers,
      correctCount: answers.filter((a) => a.isCorrect).length,
      totalCount: questionIds.length,
      completed: item.completed,
      startedAt: item.startedAt,
      completedAt: typeof item.completedAt === 'string' ? item.completedAt : undefined,
    });
  }
  return attempts;
}

export function saveAssessmentAttempts(attempts: readonly AssessmentAttempt[]): void {
  writeJsonArray(PRACTICE_STORAGE_KEYS.assessments, attempts);
}

export function loadAnswerEvidence(): AnswerEvidence[] {
  const raw = readJsonArray(PRACTICE_STORAGE_KEYS.evidence);
  const evidence: AnswerEvidence[] = [];
  for (const item of raw) {
    if (!isObjectRecord(item)) continue;
    if (
      !isNonEmptyString(item.id) ||
      !isNonEmptyString(item.questionId) ||
      !QUESTION_MAP.has(item.questionId) ||
      !isNonEmptyString(item.selectedOptionId) ||
      typeof item.isCorrect !== 'boolean' ||
      !isNonEmptyString(item.timestamp) ||
      !isNonEmptyString(item.attemptId) ||
      (item.attemptKind !== 'practice' && item.attemptKind !== 'assessment')
    ) {
      continue;
    }
    const question = QUESTION_MAP.get(item.questionId)!;
    if (!question.options.some((opt) => opt.id === item.selectedOptionId)) {
      continue;
    }
    const subject = getSubjectById(question.subjectId);
    const topic = subject ? getTopicById(subject, question.topicId) : undefined;
    if (!subject || !topic) continue;

    evidence.push({
      id: item.id,
      questionId: question.id,
      subjectId: subject.id,
      topicId: topic.id,
      selectedOptionId: item.selectedOptionId,
      isCorrect: item.isCorrect,
      timestamp: item.timestamp,
      attemptId: item.attemptId,
      attemptKind: item.attemptKind,
    });
  }
  return evidence;
}

export function saveAnswerEvidence(evidence: readonly AnswerEvidence[]): void {
  writeJsonArray(PRACTICE_STORAGE_KEYS.evidence, evidence);
}
