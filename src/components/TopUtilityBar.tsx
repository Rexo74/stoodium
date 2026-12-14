import React, { useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  FileText,
  Globe,
  KeyRound,
  ListOrdered,
  LogIn,
  LogOut,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { ThemeMode } from '../utils/storage';
import { getUserApiKey, setUserApiKey } from '../utils/apiClient';
import { AppLanguage, DemoUser, UserRole } from '../types/study';
import { getTranslations } from '../i18n/translations';
import { ProcessStageId, ProcessStepper } from './ProcessStepper';

interface TopUtilityBarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  user: DemoUser | null;
  activeRole: UserRole;
  onSwitchRole: (role: UserRole) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  isWorkspaceActive: boolean;
  progressPercent?: number;
  leftSidebarOpen?: boolean;
  onToggleLeftSidebar?: () => void;
  onOpenJumpDrawer?: () => void;
  onOpenScratchpad?: () => void;
  onOpenCheatSheet?: () => void;
  onExitToStart?: () => void;
  statusNotice?: string | null;
  inAppWarning?: string | null;
  showStepper?: boolean;
  activeStage?: ProcessStageId;
  maxReachedOrder?: number;
  hasActiveSession?: boolean;
  isSessionFinished?: boolean;
  isOnStep2?: boolean;
  onSelectStage?: (stage: ProcessStageId) => void;
}

const LANGUAGES: Array<{ code: AppLanguage; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'id', label: 'ID' },
  { code: 'zh', label: '中文' },
];

export const TopUtilityBar: React.FC<TopUtilityBarProps> = ({
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  user,
  activeRole,
  onSwitchRole,
  onOpenAuth,
  onSignOut,
  isWorkspaceActive,
  progressPercent = 0,
  leftSidebarOpen = false,
  onToggleLeftSidebar,
  onOpenJumpDrawer,
  onOpenScratchpad,
  onOpenCheatSheet,
  onExitToStart,
  statusNotice,
  inAppWarning,
  showStepper = false,
  activeStage = 'stylePace',
  maxReachedOrder = 0,
  hasActiveSession = false,
  isSessionFinished = false,
  isOnStep2 = false,
  onSelectStage,
}) => {
  const t = getTranslations(language);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [keyInput, setKeyInput] = useState(() => getUserApiKey());
  const [hasSavedKey, setHasSavedKey] = useState(() => Boolean(getUserApiKey()));

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    setUserApiKey(keyInput);
    setHasSavedKey(Boolean(keyInput.trim()));
    setKeyModalOpen(false);
  };

  const handleClearKey = () => {
    setKeyInput('');
    setUserApiKey('');
    setHasSavedKey(false);
    setKeyModalOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-30 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)]">
      {inAppWarning && (
        <div className="px-4 py-1.5 text-xs border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-primary)] flex items-center justify-between gap-3">
          <span>{t.common.inAppWarning(inAppWarning)}</span>
        </div>
      )}

      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 py-1.5 text-xs font-mono border-b border-[var(--border-hairline)] bg-[var(--accent-primary)] text-white"
        >
          {statusNotice}
        </div>
      )}

      <div className="min-h-12 px-3 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {user && onToggleLeftSidebar && (
            <button
              type="button"
              onClick={onToggleLeftSidebar}
              aria-expanded={leftSidebarOpen}
              aria-label={t.sessionHistory.toggleLabel}
              title={t.sessionHistory.title}
              className={`w-8 h-8 rounded-full inline-flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
                leftSidebarOpen
                  ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]'
              }`}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <line
                  x1="3"
                  y1="5.75"
                  x2="13"
                  y2="5.75"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                <line
                  x1="3"
                  y1="10.25"
                  x2="13"
                  y2="10.25"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}

          {isWorkspaceActive && onExitToStart ? (
            <button
              type="button"
              onClick={onExitToStart}
              aria-label={t.common.setup}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.common.setup}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={user ? onExitToStart : undefined}
            className={`font-display text-base font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 ${
              user ? 'cursor-pointer' : 'cursor-default'
            }`}
          >
            studium.ai
          </button>

          {/* Student / Teacher Mode Switcher (unlocked after sign-in) */}
          {user && (
            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-[var(--border-hairline)]">
              <span className="text-xs font-medium text-[var(--text-primary)] truncate max-w-[120px]">
                {user.name}
              </span>
              <div
                className="inline-flex border border-[var(--border-hairline)] rounded-[2px] overflow-hidden"
                role="group"
                aria-label={t.auth.roleLabel}
              >
                <button
                  type="button"
                  onClick={() => onSwitchRole('student')}
                  className={`px-2 py-0.5 text-[11px] font-mono transition-colors cursor-pointer ${
                    activeRole === 'student'
                      ? 'bg-[var(--accent-primary)] text-white font-semibold'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.common.student}
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchRole('teacher')}
                  className={`px-2 py-0.5 text-[11px] font-mono transition-colors cursor-pointer ${
                    activeRole === 'teacher'
                      ? 'bg-[var(--accent-primary)] text-white font-semibold'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.common.teacher}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap justify-end">
          {isWorkspaceActive && (
            <>
              <button
                type="button"
                onClick={onOpenJumpDrawer}
                aria-label={t.workspace.jumpToStep}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <ListOrdered className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="hidden lg:inline">{t.workspace.jumpToStep}</span>
              </button>

              <button
                type="button"
                onClick={onOpenScratchpad}
                aria-label={t.workspace.scratchpadCalc}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="hidden lg:inline">{t.workspace.scratchpadCalc}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCheatSheet}
                aria-label={t.workspace.exportCheatSheet}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="hidden xl:inline">{t.workspace.exportCheatSheet}</span>
              </button>
            </>
          )}

          {/* Mobile compact role toggle (unlocked after sign-in) */}
          {user && (
            <button
              type="button"
              onClick={() => onSwitchRole(activeRole === 'student' ? 'teacher' : 'student')}
              className="md:hidden inline-flex items-center px-2 py-1.5 text-[11px] font-mono font-semibold border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] rounded-[2px] whitespace-nowrap cursor-pointer"
            >
              {activeRole === 'student' ? t.common.student : t.common.teacher}
            </button>
          )}

          {/* Persistent Language Switcher: EN / ID / 中文 */}
          <div
            className="inline-flex items-center border border-[var(--border-hairline)] rounded-[2px] overflow-hidden"
            role="group"
            aria-label="Language"
          >
            <Globe className="w-3 h-3 text-[var(--text-muted)] mx-1.5 hidden sm:block" aria-hidden="true" />
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLanguage(lang.code)}
                aria-pressed={language === lang.code}
                className={`px-2 py-1.5 text-[11px] font-mono transition-colors cursor-pointer ${
                  language === lang.code
                    ? 'bg-[var(--accent-primary)] text-white font-semibold'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setKeyInput(getUserApiKey());
              setKeyModalOpen(true);
            }}
            aria-label={t.common.apiKey}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              hasSavedKey
                ? 'text-[var(--accent-pass)] border-[var(--accent-pass)] bg-[var(--bg-elevated)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border-[var(--border-hairline)]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{hasSavedKey ? t.common.keySaved : t.common.apiKey}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.common.paper : t.common.dark}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.common.paper}</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.common.dark}</span>
              </>
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              aria-label={t.common.signOut}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent-fail)] border border-[var(--border-hairline)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.common.signOut}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              aria-label={t.common.signIn}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] border border-[var(--border-hairline)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span className="hidden sm:inline">{t.common.signIn}</span>
            </button>
          )}
        </div>
      </div>

      {showStepper && onSelectStage && (
        <ProcessStepper
          language={language}
          activeStage={activeStage}
          maxReachedOrder={maxReachedOrder}
          hasActiveSession={hasActiveSession}
          isSessionFinished={isSessionFinished}
          sessionStepProgressPercent={progressPercent}
          isOnStep2={isOnStep2}
          onSelectStage={onSelectStage}
        />
      )}

      {keyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveKey}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[2px] p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                {t.drawers.apiKeyModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setKeyModalOpen(false)}
                aria-label={t.common.close}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {t.drawers.apiKeyModalDesc}
            </p>

            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AIza..."
              autoComplete="off"
              className="w-full px-3 py-2 text-xs font-mono bg-[var(--bg-canvas)] text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-[2px] focus:outline-none focus:border-[var(--accent-primary)]"
            />

            <div className="flex items-center justify-end gap-2">
              {hasSavedKey && (
                <button
                  type="button"
                  onClick={handleClearKey}
                  className="px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-[2px] cursor-pointer"
                >
                  {t.drawers.clearKey}
                </button>
              )}
              <button
                type="submit"
                className="px-3.5 py-1.5 text-xs font-medium bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] cursor-pointer"
              >
                {t.drawers.saveKey}
              </button>
            </div>
          </form>
        </div>
      )}
    </header>
  );
};
