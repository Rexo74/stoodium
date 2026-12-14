import React from 'react';
import { Calculator, FileText, ListOrdered, Moon, Sun, ArrowLeft } from 'lucide-react';
import { ThemeMode } from '../utils/storage';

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
    </header>
  );
};
