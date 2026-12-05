import { formatWorkedSolution } from '@/features/binary-search/lib/demoTutor';
import type { LiveTutorTurn, StructuredAssessment } from '@/features/binary-search/lib/tutorApi';
import type { BinarySearchTrace } from '@/features/binary-search/types/binarySearch';

export const LIVE_TUTOR_LIMITS = {
  maxTurns: 3,
  maxHints: 2,
  maxClarifications: 1,
} as const;

export type UnderstandingLevel = 'Demonstrated Understanding' | 'Developing' | 'Getting Started';

export interface UnderstandingSummary {
  level: UnderstandingLevel;
  evidence: string;
  nextStep: string;
}

export interface LiveTutorRunState {
  turnsUsed: number;
  hintsUsed: number;
  clarificationsUsed: number;
  isComplete: boolean;
  summary: UnderstandingSummary | null;
  messages: LiveTutorTurn[];
}

export function createInitialLiveRunState(): LiveTutorRunState {
  return {
    turnsUsed: 0,
    hintsUsed: 0,
    clarificationsUsed: 0,
    isComplete: false,
    summary: null,
    messages: [],
  };
}

export function getEffectiveMaxHints(clarificationsUsed: number): number {
  return clarificationsUsed > 0 ? 1 : LIVE_TUTOR_LIMITS.maxHints;
}

function buildNextStepFromGap(demonstratedGap?: string): string {
  const normalized = demonstratedGap?.trim();
  if (normalized) {
    return `Review ${normalized.charAt(0).toLowerCase()}${normalized.slice(1)} and re-trace [3, 8, 12, 17, 23, 31, 38, 42, 56] for target 31.`;
  }
  return 'Practice computing mid = Math.floor((low + high) / 2) and updating low or high on a new target in the Custom Playground.';
}

const ABSENT_TARGET_NEXT_STEP =
  'Trace a search where the target is absent (for example, searching for 25 in [3, 8, 12, 17, 23, 31, 38, 42, 56]) to verify the termination condition low > high.';

export function applyEmptySubmissionToRun(
  state: LiveTutorRunState,
  trace: BinarySearchTrace,
): LiveTutorRunState {
  if (state.isComplete || state.turnsUsed >= LIVE_TUTOR_LIMITS.maxTurns) {
    return state;
  }

  const nextTurns = state.turnsUsed + 1;
  const studentTurn: LiveTutorTurn = {
    id: `live-student-${Date.now()}-${nextTurns}`,
    role: 'student',
    content: '(empty submission)',
  };

  if (nextTurns >= LIVE_TUTOR_LIMITS.maxTurns) {
    const solutionTurn: LiveTutorTurn = {
      id: `live-solution-${Date.now()}-${nextTurns}`,
      role: 'tutor',
      content: `Turn 3 limit reached.\n\n${formatWorkedSolution(trace)}`,
    };
    return {
      ...state,
      turnsUsed: nextTurns,
      isComplete: true,
      summary: {
        level: 'Getting Started',
        evidence: 'Reached the 3-turn limit without a complete Binary Search trace.',
        nextStep: buildNextStepFromGap('computing low, mid, high and boundary updates'),
      },
      messages: [...state.messages, studentTurn, solutionTurn],
    };
  }

  const tutorTurn: LiveTutorTurn = {
    id: `live-tutor-${Date.now()}-${nextTurns}`,
    role: 'tutor',
    content:
      'An empty message still uses 1 turn. Share your low, mid, high trace or reasoning for finding 31.',
  };

  return {
    ...state,
    turnsUsed: nextTurns,
    messages: [...state.messages, studentTurn, tutorTurn],
  };
}

export function applyShowSolutionToRun(
  state: LiveTutorRunState,
  trace: BinarySearchTrace,
): LiveTutorRunState {
  if (state.isComplete || state.turnsUsed >= LIVE_TUTOR_LIMITS.maxTurns) {
    return state;
  }

  const nextTurns = state.turnsUsed + 1;
  const solutionTurn: LiveTutorTurn = {
    id: `live-solution-${Date.now()}-${nextTurns}`,
    role: 'tutor',
    content: formatWorkedSolution(trace),
  };

  return {
    ...state,
    turnsUsed: nextTurns,
    isComplete: true,
    summary: {
      level: 'Getting Started',
      evidence: 'Requested the worked solution before completing the trace independently.',
      nextStep: buildNextStepFromGap('step-by-step Binary Search pointer updates'),
    },
    messages: [...state.messages, solutionTurn],
  };
}

export function applyAssessmentToRun(
  state: LiveTutorRunState,
  assessment: StructuredAssessment,
  model: string,
  trace: BinarySearchTrace,
): LiveTutorRunState {
  if (state.isComplete || state.turnsUsed >= LIVE_TUTOR_LIMITS.maxTurns) {
    return state;
  }

  const nextTurns = state.turnsUsed + 1;

  if (assessment.verdict === 'correct') {
    const level: UnderstandingLevel =
      state.hintsUsed === 0 ? 'Demonstrated Understanding' : 'Developing';
    const nextStep =
      level === 'Demonstrated Understanding'
        ? ABSENT_TARGET_NEXT_STEP
        : buildNextStepFromGap(assessment.demonstratedGap);

    const tutorTurn: LiveTutorTurn = {
      id: `live-tutor-${Date.now()}-${nextTurns}`,
      role: 'tutor',
      content: assessment.feedback,
      model,
    };

    return {
      ...state,
      turnsUsed: nextTurns,
      isComplete: true,
      summary: {
        level,
        evidence: assessment.evidence,
        nextStep,
      },
      messages: [...state.messages, tutorTurn],
    };
  }

  if (
    assessment.verdict === 'clarification_request' &&
    state.turnsUsed === 0 &&
    state.clarificationsUsed < LIVE_TUTOR_LIMITS.maxClarifications
  ) {
    const tutorTurn: LiveTutorTurn = {
      id: `live-tutor-${Date.now()}-${nextTurns}`,
      role: 'tutor',
      content: assessment.clarification ?? assessment.feedback,
      model,
    };

    return {
      ...state,
      turnsUsed: nextTurns,
      clarificationsUsed: state.clarificationsUsed + 1,
      messages: [...state.messages, tutorTurn],
    };
  }

  if (assessment.verdict === 'off_topic' || assessment.verdict === 'injection') {
    if (nextTurns >= LIVE_TUTOR_LIMITS.maxTurns) {
      const solutionTurn: LiveTutorTurn = {
        id: `live-solution-${Date.now()}-${nextTurns}`,
        role: 'tutor',
        content: `${assessment.feedback}\n\n${formatWorkedSolution(trace)}`,
        model,
      };
      return {
        ...state,
        turnsUsed: nextTurns,
        isComplete: true,
        summary: {
          level: 'Getting Started',
          evidence: assessment.evidence,
          nextStep: buildNextStepFromGap(assessment.demonstratedGap),
        },
        messages: [...state.messages, solutionTurn],
      };
    }

    const tutorTurn: LiveTutorTurn = {
      id: `live-tutor-${Date.now()}-${nextTurns}`,
      role: 'tutor',
      content: assessment.feedback,
      model,
    };

    return {
      ...state,
      turnsUsed: nextTurns,
      messages: [...state.messages, tutorTurn],
    };
  }

  // Incorrect or partial (treated as incorrect for flow purposes)
  if (nextTurns >= LIVE_TUTOR_LIMITS.maxTurns) {
    const solutionTurn: LiveTutorTurn = {
      id: `live-solution-${Date.now()}-${nextTurns}`,
      role: 'tutor',
      content: `${assessment.feedback}\n\n${formatWorkedSolution(trace)}`,
      model,
    };

    return {
      ...state,
      turnsUsed: nextTurns,
      isComplete: true,
      summary: {
        level: 'Getting Started',
        evidence: assessment.evidence,
        nextStep: buildNextStepFromGap(assessment.demonstratedGap),
      },
      messages: [...state.messages, solutionTurn],
    };
  }

  const maxHints = getEffectiveMaxHints(state.clarificationsUsed);
  const canGiveHint = state.hintsUsed < maxHints;
  const nextHints = canGiveHint ? state.hintsUsed + 1 : state.hintsUsed;
  const content = canGiveHint
    ? `Hint ${nextHints}: ${assessment.hint ?? assessment.feedback}`
    : assessment.feedback;

  const tutorTurn: LiveTutorTurn = {
    id: `live-tutor-${Date.now()}-${nextTurns}`,
    role: 'tutor',
    content,
    model,
  };

  return {
    ...state,
    turnsUsed: nextTurns,
    hintsUsed: nextHints,
    messages: [...state.messages, tutorTurn],
  };
}
