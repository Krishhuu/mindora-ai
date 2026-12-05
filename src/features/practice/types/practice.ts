export type PracticeDifficulty = 'Foundational' | 'Intermediate' | 'Advanced';

export interface PracticeOption {
  id: string;
  text: string;
}

export interface PracticeQuestion {
  id: string;
  title: string;
  prompt: string;
  subjectId: string;
  topicId: string;
  difficulty: PracticeDifficulty;
  options: readonly PracticeOption[];
  correctOptionId: string;
  explanation: string;
  hint?: string;
}

export interface SubmittedAnswer {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  submittedAt: string;
}

export interface AnswerEvidence {
  id: string;
  questionId: string;
  subjectId: string;
  topicId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  timestamp: string;
  attemptId: string;
  attemptKind: 'practice' | 'assessment';
}

export interface PracticeSessionRecord {
  id: string;
  questionIds: readonly string[];
  answers: readonly SubmittedAnswer[];
  completed: boolean;
  startedAt: string;
  completedAt?: string;
}

export interface AssessmentAttempt {
  id: string;
  subjectId?: string;
  topicId?: string;
  difficulty: PracticeDifficulty | 'All';
  questionIds: readonly string[];
  answers: readonly SubmittedAnswer[];
  correctCount: number;
  totalCount: number;
  completed: boolean;
  startedAt: string;
  completedAt?: string;
}
