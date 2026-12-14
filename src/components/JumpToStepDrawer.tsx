import React from 'react';
import { Check, Lock, X } from 'lucide-react';
import { AppLanguage, Deck, PacingMode, StepOutcome } from '../types/study';
import { getTranslations } from '../i18n/translations';

interface JumpToStepDrawerProps {
  language: AppLanguage;
  isOpen: boolean;
  onClose: () => void;
  deck: Deck;
  pacingMode: PacingMode;
  currentRoundIndex: number;
  currentStepIndex: number;
  outcomes: Record<string, StepOutcome>;
  completedStepIds: string[];
  onJump: (roundIndex: number, stepIndex: number) => void;
}

export const JumpToStepDrawer: React.FC<JumpToStepDrawerProps> = ({
  language,
  isOpen,
  onClose,
  deck,
  pacingMode,
  currentRoundIndex,
  currentStepIndex,
  outcomes,
  completedStepIds,
  onJump,
}) => {
  const t = getTranslations(language);

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-start bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label={t.drawers.jumpTitle}
    >
      <div className="w-full max-w-md h-full bg-[var(--bg-surface)] border-r border-[var(--border-hairline)] flex flex-col">
        <div className="h-12 px-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {t.drawers.jumpTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-[2px] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {pacingMode === 'sprint' && (
            <div className="p-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs text-[var(--text-muted)] rounded-[2px]">
              {t.drawers.sprintHint}
            </div>
          )}

          {deck.rounds.map((round, rIdx) => (
            <div key={round.roundNumber} className="space-y-2">
              <div className="font-mono text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                {round.roundNumber}. {round.roundTitle}
              </div>

              <div className="space-y-1.5">
                {round.steps.map((step, sIdx) => {
                  const isCurrent = rIdx === currentRoundIndex && sIdx === currentStepIndex;
                  const isCompleted = completedStepIds.includes(step.id);
                  const outcome = outcomes[step.id];
                  const isUnlocked =
                    pacingMode !== 'sprint' ||
                    isCurrent ||
                    isCompleted ||
                    rIdx < currentRoundIndex ||
                    (rIdx === currentRoundIndex && sIdx <= currentStepIndex);

                  if (!isUnlocked) {
                    return (
                      <div
                        key={step.id}
                        className="px-3 py-2.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs text-[var(--text-muted)] rounded-[2px] flex items-center justify-between gap-2 opacity-60"
                      >
                        <span className="font-mono tabular-nums">
                          {t.drawers.stepHiddenSprint(sIdx + 1)}
                        </span>
                        <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </div>
                    );
                  }

                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => {
                        onJump(rIdx, sIdx);
                        onClose();
                      }}
                      className={`w-full text-left px-3 py-2.5 border rounded-[2px] transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                        isCurrent
                          ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                          {t.workspace.stepStyleLabel(sIdx + 1, step.style)}
                        </div>
                        <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                          {step.headline}
                        </div>
                      </div>

                      {outcome?.status === 'passed_first_try' && (
                        <Check
                          className="w-4 h-4 text-[var(--accent-pass)] shrink-0 mt-0.5"
                          aria-label={t.workspace.pass}
                        />
                      )}
                      {outcome?.status === 'needed_retry' && (
                        <span className="font-mono text-[11px] text-[var(--accent-warn)] shrink-0">
                          {t.workspace.retry}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
