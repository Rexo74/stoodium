import {
  AppLanguage,
  Deck,
  LearningStyle,
  PacingMode,
  StudyStep,
  TutorMessage,
} from '../types/study';

export type StatusCallback = (message: string | null) => void;

const USER_KEY_STORAGE = 'studium_user_gemini_key';

export function getUserApiKey(): string {
  try {
    return window.localStorage.getItem(USER_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setUserApiKey(key: string): void {
  try {
    const cleaned = key.trim();
    if (cleaned) {
      window.localStorage.setItem(USER_KEY_STORAGE, cleaned);
    } else {
      window.localStorage.removeItem(USER_KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
}

function formatHttpError(status: number, dataError?: string): string {
  if (dataError) {
    const trimmed = dataError.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as { error?: { message?: string } };
        if (parsed?.error?.message) {
          if (/high demand|UNAVAILABLE/i.test(parsed.error.message)) {
            return 'AI servers are temporarily busy. Please try again in a few seconds.';
          }
          return parsed.error.message;
        }
      } catch {
        // ignore JSON parse errors
      }
    }
    return dataError;
  }
  if (status === 413) {
    return 'Uploaded file is too large for the server. Try a smaller image or PDF under 3 MB.';
  }
  if (status === 504) {
    return 'Server took too long to respond. Try Sprint pacing mode or shorter notes.';
  }
  if (status === 503) {
    return 'AI servers are temporarily busy. Please try again in a few seconds.';
  }
  if (status === 429) {
    return 'API rate limit reached. Wait a few seconds and try again.';
  }
  return `Request failed (${status})`;
}

async function postWithRetry<T>(
  url: string,
  payload: unknown,
  onStatus?: StatusCallback,
  timeoutMs = 58000,
  externalSignal?: AbortSignal
): Promise<T> {
  const maxClientRetries = 1;
  let attempt = 0;

  try {
    while (true) {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), timeoutMs);

      const onExternalAbort = () => controller.abort();
      if (externalSignal) {
        if (externalSignal.aborted) {
          window.clearTimeout(timer);
          throw new Error('Generation cancelled.');
        }
        externalSignal.addEventListener('abort', onExternalAbort);
      }

      try {
        const userApiKey = getUserApiKey();
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (userApiKey) {
          headers['x-gemini-api-key'] = userApiKey;
        }

        const res = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        const data = await res.json().catch(() => ({}));
        const dataError = (data as { error?: string }).error;
        const isMissingKey =
          res.status === 503 && /No Gemini API key found/i.test(dataError || '');

        if ((res.status === 429 || (res.status === 503 && !isMissingKey)) && attempt < maxClientRetries) {
          attempt++;
          const waitSeconds = res.status === 429 ? 3 : 2;
          onStatus?.(
            res.status === 429
              ? `Rate limit hit—retrying in ${waitSeconds}s`
              : `AI servers busy—retrying in ${waitSeconds}s`
          );
          await new Promise((resolve) => setTimeout(resolve, waitSeconds * 1000));
          onStatus?.(null);
          continue;
        }

        if (!res.ok) {
          const msg = formatHttpError(res.status, dataError);
          throw new Error(msg);
        }
        return data as T;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          if (externalSignal?.aborted) {
            throw new Error('Generation cancelled.');
          }
          throw new Error('Request timed out. Try a shorter note or Sprint pacing mode.');
        }
        throw err;
      } finally {
        window.clearTimeout(timer);
        externalSignal?.removeEventListener('abort', onExternalAbort);
      }
    }
  } finally {
    onStatus?.(null);
  }
}

export async function extractMediaText(
  params: {
    mimeType: string;
    base64Data: string;
    targetField: 'kisi-kisi' | 'materi';
    language: AppLanguage;
  },
  onStatus?: StatusCallback
): Promise<string> {
  const data = await postWithRetry<{ text: string }>(
    '/api/media/extract',
    params,
    onStatus,
    55000
  );
  return data.text;
}

export async function generateStudyDeck(
  params: {
    learningStyleInput: string;
    preferredStyle: LearningStyle;
    subjectCategory: string;
    subtopic: string;
    pacingMode: PacingMode;
    kisiKisi: string;
    materi: string;
    language: AppLanguage;
  },
  onStatus?: StatusCallback,
  signal?: AbortSignal
): Promise<Deck> {
  const data = await postWithRetry<{ deck: Deck }>(
    '/api/deck/generate',
    params,
    onStatus,
    58000,
    signal
  );
  return data.deck;
}

export interface GeneratedTeacherMaterialResponse {
  bahanMateri: string;
  learningObjectives: string[];
  quizIdeas: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
  assignmentPrompt: string;
}

export async function generateTeacherMaterial(
  params: {
    subject: string;
    gradeLevel: string;
    topic: string;
    language: AppLanguage;
  },
  onStatus?: StatusCallback
): Promise<GeneratedTeacherMaterialResponse> {
  return postWithRetry<GeneratedTeacherMaterialResponse>(
    '/api/teacher/generate',
    params,
    onStatus,
    55000
  );
}

export async function transformStudyStep(
  params: {
    step: StudyStep;
    action: 'switch_style' | 'split' | 'shorten';
    targetStyle?: LearningStyle;
    detectedLanguage?: string;
    language: AppLanguage;
  },
  onStatus?: StatusCallback
): Promise<{ step?: StudyStep; steps?: StudyStep[] }> {
  return postWithRetry<{ step?: StudyStep; steps?: StudyStep[] }>(
    '/api/step/transform',
    params,
    onStatus,
    45000
  );
}

export async function generateStepPhoto(
  params: {
    headline: string;
    kisiKisiTarget: string;
    visualOverview: string;
    subjectCategory: string;
    language: AppLanguage;
  },
  onStatus?: StatusCallback
): Promise<string> {
  const data = await postWithRetry<{ imageUrl: string }>(
    '/api/step/image',
    params,
    onStatus,
    55000
  );
  return data.imageUrl;
}

export async function askSideTutor(
  params: {
    step: StudyStep;
    kisiKisiTarget: string;
    pacingMode: PacingMode;
    learningStyle: string;
    latestWrongAnswer: string | null;
    trigger?: string;
    userMessage: string;
    expand?: boolean;
    history: TutorMessage[];
    language: AppLanguage;
  },
  onStatus?: StatusCallback
): Promise<string> {
  const data = await postWithRetry<{ reply: string }>(
    '/api/tutor',
    {
      ...params,
      history: params.history.map((m) => ({ role: m.role, text: m.text })),
    },
    onStatus,
    45000
  );
  return data.reply;
}
