export interface LiveTutorTurn {
  id: string;
  role: 'student' | 'tutor';
  content: string;
  model?: string;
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
}

interface TutorApiSuccess {
  ok: true;
  data: {
    reply: string;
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

function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL as string | undefined;
  return (raw?.trim() || 'http://localhost:3001').replace(/\/+$/, '');
}

export async function requestBinarySearchTutorReply(params: {
  message: string;
  history: readonly Pick<LiveTutorTurn, 'role' | 'content'>[];
  context: LiveTutorStepContext;
}): Promise<{ reply: string; model: string; provider: 'gemini' }> {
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

  return parsed.data;
}
