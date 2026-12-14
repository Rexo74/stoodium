import { Deck, LearningStyle, PacingMode, StudyStep, TutorMessage } from '../types/study';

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

async function postWithRetry<T>(
  url: string,
  payload: unknown,
  onStatus?: StatusCallback,
  timeoutMs = 45000,
  externalSignal?: AbortSignal
): Promise<T> {
  const maxClientRetries = 2;
  let attempt = 0;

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

      if (res.status === 429 && attempt < maxClientRetries) {
        attempt++;
        const waitSeconds = 3;
        onStatus?.(`Rate limit hit—retrying in ${waitSeconds}s`);
        await new Promise((resolve) => setTimeout(resolve, waitSeconds * 1000));
        onStatus?.(null);
        continue;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = (data as { error?: string }).error || `Request failed (${res.status})`;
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
}

export async function extractMediaText(
  params: { mimeType: string; base64Data: string; targetField: 'kisi-kisi' | 'materi' },
  onStatus?: StatusCallback
): Promise<string> {
  const data = await postWithRetry<{ text: string }>('/api/media/extract', params, onStatus);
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
  },
  onStatus?: StatusCallback,
  signal?: AbortSignal
): Promise<Deck> {
  const data = await postWithRetry<{ deck: Deck }>(
    '/api/deck/generate',
    params,
    onStatus,
    45000,
    signal
  );
  return data.deck;
}

export async function transformStudyStep(
  params: {
    step: StudyStep;
    action: 'switch_style' | 'split' | 'shorten';
    targetStyle?: LearningStyle;
    detectedLanguage?: string;
  },
  onStatus?: StatusCallback
): Promise<{ step?: StudyStep; steps?: StudyStep[] }> {
  return postWithRetry<{ step?: StudyStep; steps?: StudyStep[] }>(
    '/api/step/transform',
    params,
    onStatus
  );
}

export async function generateStepPhoto(
  params: {
    headline: string;
    kisiKisiTarget: string;
    visualOverview: string;
    subjectCategory: string;
  },
  onStatus?: StatusCallback
): Promise<string> {
  const data = await postWithRetry<{ imageUrl: string }>(
    '/api/step/image',
    params,
    onStatus,
    60000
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
  },
  onStatus?: StatusCallback
): Promise<string> {
  const data = await postWithRetry<{ reply: string }>(
    '/api/tutor',
    {
      ...params,
      history: params.history.map((m) => ({ role: m.role, text: m.text })),
    },
    onStatus
  );
  return data.reply;
}
