import React, { useState } from 'react';
import { Calculator, FileText, KeyRound, ListOrdered, Moon, Sun, ArrowLeft, X } from 'lucide-react';
import { ThemeMode } from '../utils/storage';
import { getUserApiKey, setUserApiKey } from '../utils/apiClient';

interface TopUtilityBarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  isWorkspaceActive: boolean;
  progressPercent?: number;
  onOpenJumpDrawer?: () => void;
  onOpenScratchpad?: () => void;
  onOpenCheatSheet?: () => void;
  onExitToStart?: () => void;
  statusNotice?: string | null;
  inAppWarning?: string | null;
}

export const TopUtilityBar: React.FC<TopUtilityBarProps> = ({
  theme,
  onToggleTheme,
  isWorkspaceActive,
  progressPercent = 0,
  onOpenJumpDrawer,
  onOpenScratchpad,
  onOpenCheatSheet,
  onExitToStart,
  statusNotice,
  inAppWarning,
}) => {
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
          <span>
            Opened inside {inAppWarning} in-app browser. Open in Safari or Chrome so your study progress saves reliably.
          </span>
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

      <div className="h-12 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {isWorkspaceActive && onExitToStart ? (
            <button
              type="button"
              onClick={onExitToStart}
              aria-label="Back to start screen"
              className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Setup</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onExitToStart}
            className="font-display text-base font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            studium.ai
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isWorkspaceActive && (
            <>
              <button
                type="button"
                onClick={onOpenJumpDrawer}
                aria-label="Jump to Step"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors"
              >
                <ListOrdered className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="hidden sm:inline">Jump to Step</span>
              </button>

              <button
                type="button"
                onClick={onOpenScratchpad}
                aria-label="Scratchpad and Calculator"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors"
              >
                <Calculator className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="hidden sm:inline">Scratchpad &amp; Calc</span>
              </button>

              <button
                type="button"
                onClick={onOpenCheatSheet}
                aria-label="Export Cheat Sheet"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="hidden md:inline">Export Cheat Sheet</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              setKeyInput(getUserApiKey());
              setKeyModalOpen(true);
            }}
            aria-label="Gemini API Key"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-[2px] whitespace-nowrap shrink-0 transition-colors ${
              hasSavedKey
                ? 'text-[var(--accent-pass)] border-[var(--accent-pass)] bg-[var(--bg-elevated)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border-[var(--border-hairline)]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{hasSavedKey ? 'Key Saved' : 'API Key'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Warm Paper mode' : 'Switch to Dark mode'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-[2px] whitespace-nowrap shrink-0 transition-colors"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Paper</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </div>
      </div>

      {isWorkspaceActive && (
        <div
          className="h-[3px] w-full bg-[var(--bg-elevated)]"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Study session progress"
        >
          <div
            className="h-full bg-[var(--accent-primary)] transition-transform duration-200 origin-left"
            style={{ transform: `scaleX(${Math.max(0, Math.min(100, progressPercent)) / 100})` }}
          />
        </div>
      )}

      {keyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveKey}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[2px] p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Your Gemini API Key
              </h2>
              <button
                type="button"
                onClick={() => setKeyModalOpen(false)}
                aria-label="Close modal"
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Enter your own Google AI Studio API key so AI requests use your own quota. It stays in this browser&apos;s localStorage.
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
                  className="px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-[2px]"
                >
                  Clear Key
                </button>
              )}
              <button
                type="submit"
                className="px-3.5 py-1.5 text-xs font-medium bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px]"
              >
                Save Key
              </button>
            </div>
          </form>
        </div>
      )}
    </header>
  );
};
