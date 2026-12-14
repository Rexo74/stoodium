import { SessionHistorySummary, StudySession } from '../types/study';
import { getTotalStepsCount } from './studyLogic';

const ACTIVE_SESSION_KEY = 'stepgrid_active_session_v1';
const HISTORY_SESSIONS_KEY = 'stepgrid_history_sessions_v1';
const THEME_KEY = 'stepgrid_theme_v1';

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
