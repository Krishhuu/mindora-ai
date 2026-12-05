export interface LiveTutorTurn {
  id: string;
  role: 'student' | 'tutor';
  content: string;
  model?: string;
}

export type AssessmentVerdict =
  'correct' | 'incorrect' | 'partial' | 'off_topic' | 'injection' | 'clarification_request';

export interface StructuredAssessment {
  verdict: AssessmentVerdict;
  feedback: string;
  evidence: string;
  hint?: string;
  clarification?: string;
  demonstratedGap?: string;
}

export interface LiveTutorStepContext {
  array: readonly number[];
  target: number;
  stepNumber: number;
  low: number;
  high: number;
  mid: number;
  midValue: number;
  isComplete?: boolean;
  turnNumber?: number;
  hintsUsed?: number;
  clarificationsUsed?: number;
}

interface TutorApiSuccess {
  ok: true;
  data: {
    assessment: StructuredAssessment;
    model: string;
    provider: 'gemini';
  };
}

interface TutorApiError {
  ok: false;
  error?: {
    code?: string;
    message?: string;
  };
}

const VALID_VERDICTS: ReadonlySet<AssessmentVerdict> = new Set([
  'correct',
  'incorrect',
  'partial',
  'off_topic',
  'injection',
  'clarification_request',
]);

function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL as string | undefined;
  const trimmed = raw?.trim();
  if (trimmed) {
    return trimmed.replace(/\/+$/, '');
  }
  return import.meta.env.DEV ? 'http://localhost:3001' : '';
}

function isValidAssessment(value: unknown): value is StructuredAssessment {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const obj = value as Record<string, unknown>;
  return (
    typeof obj.verdict === 'string' &&
    VALID_VERDICTS.has(obj.verdict as AssessmentVerdict) &&
    typeof obj.feedback === 'string' &&
    obj.feedback.trim().length > 0 &&
    typeof obj.evidence === 'string' &&
    obj.evidence.trim().length > 0
  );
}

export async function requestBinarySearchTutorReply(params: {
  message: string;
  history: readonly Pick<LiveTutorTurn, 'role' | 'content'>[];
  context: LiveTutorStepContext;
}): Promise<{ assessment: StructuredAssessment; model: string; provider: 'gemini' }> {
  const endpoint = `${getApiBaseUrl()}/api/v1/tutor/binary-search`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: params.message,
        history: params.history.slice(-12),
        context: params.context,
      }),
    });
  } catch {
    throw new Error(
      'Unable to reach the Mindora backend server. Start the API server (npm run dev:server) and try again.',
    );
  }

  let parsed: TutorApiSuccess | TutorApiError;
  try {
    parsed = (await response.json()) as TutorApiSuccess | TutorApiError;
  } catch {
    throw new Error('Received an invalid response from the Mindora AI server.');
  }

  if (!response.ok || !parsed.ok) {
    const message = !parsed.ok && parsed.error?.message ? parsed.error.message : undefined;
    throw new Error(message || 'The Gemini AI tutor could not complete your request.');
  }

  if (!isValidAssessment(parsed.data?.assessment)) {
    throw new Error('Received an invalid structured assessment from the AI tutor.');
  }

  return parsed.data;
}
