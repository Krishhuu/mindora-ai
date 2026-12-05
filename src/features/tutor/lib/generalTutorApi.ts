import type { LearningLevel, TeachingModeId } from '@/features/tutor/types/tutor';

export interface GeneralTutorApiHistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface GeneralTutorApiResult {
  reply: string;
  model: string;
  provider: 'gemini';
  mode: TeachingModeId;
}

interface GeneralTutorApiSuccess {
  ok: true;
  data: GeneralTutorApiResult;
}

interface GeneralTutorApiError {
  ok: false;
  error?: {
    code?: string;
    message?: string;
  };
}

function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL as string | undefined;
  const trimmed = raw?.trim();
  if (trimmed) {
    return trimmed.replace(/\/+$/, '');
  }
  return import.meta.env.DEV ? 'http://localhost:3001' : '';
}

export async function requestGeneralTutorReply(params: {
  message: string;
  mode: TeachingModeId;
  context: {
    subjectName?: string;
    topicName?: string;
    learningLevel: LearningLevel;
  };
  history: readonly GeneralTutorApiHistoryTurn[];
}): Promise<GeneralTutorApiResult> {
  const endpoint = `${getApiBaseUrl()}/api/v1/tutor/chat`;

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: params.message,
        mode: params.mode,
        context: params.context,
        history: params.history.slice(-16),
      }),
    });
  } catch {
    throw new Error(
      'Unable to reach the Mindora AI server. Check your connection or local server and try again.',
    );
  }

  let parsed: GeneralTutorApiSuccess | GeneralTutorApiError;
  try {
    parsed = (await response.json()) as GeneralTutorApiSuccess | GeneralTutorApiError;
  } catch {
    throw new Error('Received an invalid response from the Mindora AI server.');
  }

  if (
    !response.ok ||
    !parsed.ok ||
    typeof parsed.data?.reply !== 'string' ||
    !parsed.data.reply.trim()
  ) {
    const message = !parsed.ok && parsed.error?.message ? parsed.error.message : undefined;
    throw new Error(message || 'The Gemini AI tutor could not complete your request.');
  }

  return parsed.data;
}
