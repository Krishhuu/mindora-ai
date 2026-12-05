import { PRACTICE_QUESTIONS } from '@/features/practice/data/questions';
import type {
  PracticeDifficulty,
  PracticeQuestion,
  SubmittedAnswer,
} from '@/features/practice/types/practice';

export interface PracticeFilterOptions {
  query?: string;
  subjectId?: string;
  topicId?: string;
  difficulty?: PracticeDifficulty | 'All';
}

export function filterPracticeQuestions(
  questions: readonly PracticeQuestion[],
  {
    query = '',
    subjectId = 'All',
    topicId = 'All',
    difficulty = 'All',
  }: PracticeFilterOptions = {},
): PracticeQuestion[] {
  const normalizedQuery = query.trim().toLowerCase();

  return questions.filter((question) => {
    if (subjectId !== 'All' && question.subjectId !== subjectId) {
      return false;
    }

    if (topicId !== 'All' && question.topicId !== topicId) {
      return false;
    }

    if (difficulty !== 'All' && question.difficulty !== difficulty) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      question.title.toLowerCase().includes(normalizedQuery) ||
      question.prompt.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function getQuestionById(questionId: string): PracticeQuestion | undefined {
  return PRACTICE_QUESTIONS.find((q) => q.id === questionId);
}

export function evaluateAnswer(question: PracticeQuestion, selectedOptionId: string): boolean {
  return question.correctOptionId === selectedOptionId;
}

export function countCorrectAnswers(answers: readonly SubmittedAnswer[]): number {
  return answers.filter((a) => a.isCorrect).length;
}
