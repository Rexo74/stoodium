import {
  AppLanguage,
  ChatThread,
  DemoUser,
  SessionHistorySummary,
  StudySession,
  TeacherMaterialPack,
} from '../types/study';
import { getTotalStepsCount } from './studyLogic';

const ACTIVE_SESSION_KEY = 'stepgrid_active_session_v1';
const HISTORY_SESSIONS_KEY = 'stepgrid_history_sessions_v1';
const THEME_KEY = 'stepgrid_theme_v1';
const LANGUAGE_KEY = 'studium_language_v1';
const AUTH_USER_KEY = 'studium_demo_user_v1';
const CHAT_THREADS_KEY = 'studium_chat_threads_v1';
const TEACHER_PACKS_KEY = 'studium_teacher_packs_v1';

export type ThemeMode = 'dark' | 'paper';

export function loadTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    return raw === 'paper' ? 'paper' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors in restricted webviews
  }
}

export function loadLanguage(): AppLanguage {
  try {
    const raw = window.localStorage.getItem(LANGUAGE_KEY);
    if (raw === 'id' || raw === 'zh' || raw === 'en') {
      return raw;
    }
    return 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(lang: AppLanguage): void {
  try {
    window.localStorage.setItem(LANGUAGE_KEY, lang);
  } catch {
    // Ignore storage errors
  }
}

export function loadDemoUser(): DemoUser | null {
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoUser;
    if (!parsed || !parsed.email || (parsed.role !== 'student' && parsed.role !== 'teacher')) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveDemoUser(user: DemoUser | null): void {
  try {
    if (user) {
      window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(AUTH_USER_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadChatThreads(): ChatThread[] {
  try {
    const raw = window.localStorage.getItem(CHAT_THREADS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatThread[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveChatThreads(threads: ChatThread[]): void {
  try {
    window.localStorage.setItem(CHAT_THREADS_KEY, JSON.stringify(threads.slice(0, 30)));
  } catch {
    // Ignore storage errors
  }
}

export function loadTeacherPacks(): TeacherMaterialPack[] {
  try {
    const raw = window.localStorage.getItem(TEACHER_PACKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TeacherMaterialPack[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTeacherPacks(packs: TeacherMaterialPack[]): void {
  try {
    window.localStorage.setItem(TEACHER_PACKS_KEY, JSON.stringify(packs.slice(0, 15)));
  } catch {
    // Ignore storage errors
  }
}

export function loadActiveSession(): StudySession | null {
  try {
    const raw = window.localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StudySession;
  } catch {
    return null;
  }
}

export function saveSession(session: StudySession): void {
  try {
    window.localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));

    const existing = loadSessionRecords();
    const filtered = existing.filter((s) => s.id !== session.id);
    const updated = [session, ...filtered].slice(0, 12);
    window.localStorage.setItem(HISTORY_SESSIONS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore quota/storage errors
  }
}

export function loadSessionRecords(): StudySession[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_SESSIONS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StudySession[];
  } catch {
    return [];
  }
}

export function renameSessionRecord(sessionId: string, newTitle: string): void {
  const trimmed = newTitle.trim();
  if (!trimmed) return;
  try {
    const records = loadSessionRecords();
    const updated = records.map((s) =>
      s.id === sessionId
        ? { ...s, deck: { ...s.deck, deckTitle: trimmed }, updatedAt: Date.now() }
        : s
    );
    window.localStorage.setItem(HISTORY_SESSIONS_KEY, JSON.stringify(updated));

    const active = loadActiveSession();
    if (active && active.id === sessionId) {
      window.localStorage.setItem(
        ACTIVE_SESSION_KEY,
        JSON.stringify({
          ...active,
          deck: { ...active.deck, deckTitle: trimmed },
          updatedAt: Date.now(),
        })
      );
    }
  } catch {
    // Ignore storage errors
  }
}

export function deleteSessionRecord(sessionId: string): void {
  try {
    const records = loadSessionRecords();
    const filtered = records.filter((s) => s.id !== sessionId);
    window.localStorage.setItem(HISTORY_SESSIONS_KEY, JSON.stringify(filtered));

    const active = loadActiveSession();
    if (active && active.id === sessionId) {
      if (filtered[0]) {
        window.localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(filtered[0]));
      } else {
        window.localStorage.removeItem(ACTIVE_SESSION_KEY);
      }
    }
  } catch {
    // Ignore storage errors
  }
}

export function getSessionHistorySummaries(): SessionHistorySummary[] {
  return loadSessionRecords().map((s) => ({
    id: s.id,
    deckTitle: s.deck.deckTitle,
    subjectCategory: s.subjectCategory,
    roundIndex: s.currentRoundIndex,
    stepIndex: s.currentStepIndex,
    totalStepsInRound: s.deck.rounds[s.currentRoundIndex]?.steps.length ?? 0,
    completedCount: s.completedStepIds.length,
    totalSteps: getTotalStepsCount(s.deck),
    updatedAt: s.updatedAt,
    isFinished: s.isFinished,
  }));
}
