import React from 'react';
import { Check } from 'lucide-react';
import { AppLanguage } from '../types/study';
import { getTranslations } from '../i18n/translations';

export type ProcessStageId =
  | 'stylePace'
  | 'topicNotes'
  | 'studySteps'
  | 'quiz'
  | 'wrapUp';

interface ProcessStepperProps {
  language: AppLanguage;
  activeStage: ProcessStageId;
  maxReachedOrder: number;
  hasActiveSession: boolean;
  isSessionFinished: boolean;
  sessionStepProgressPercent?: number;
  isOnStep2?: boolean;
  onSelectStage: (stage: ProcessStageId) => void;
}

const STAGE_LIST: Array<{ id: ProcessStageId; order: number }> = [
  { id: 'stylePace', order: 0 },
  { id: 'topicNotes', order: 1 },
  { id: 'studySteps', order: 2 },
  { id: 'quiz', order: 3 },
  { id: 'wrapUp', order: 4 },
];

export function getProximityColor(percent: number): string {
  if (percent >= 85) return 'var(--accent-pass)';
  if (percent >= 60) return 'var(--accent-primary)';
  if (percent >= 35) return 'var(--accent-warn)';
  return 'var(--accent-fail)';
}

export const ProcessStepper: React.FC<ProcessStepperProps> = ({
  language,
  activeStage,
  maxReachedOrder,
  hasActiveSession,
  isSessionFinished,
  sessionStepProgressPercent = 0,
  isOnStep2 = false,
  onSelectStage,
}) => {
  const t = getTranslations(language);

  const stageLabels: Record<ProcessStageId, string> = {
    stylePace: t.stepper.stylePace,
    topicNotes: t.stepper.topicNotes,
    studySteps: t.stepper.studySteps,
    quiz: t.stepper.quiz,
    wrapUp: t.stepper.wrapUp,
  };

  const activeOrder = STAGE_LIST.find((s) => s.id === activeStage)?.order ?? 0;

  // Compute overall progress percentage from current stage + active step progress
  const overallPercent = (() => {
    if (activeStage === 'wrapUp' || isSessionFinished) return 100;
    if (activeStage === 'quiz') return Math.max(80, Math.min(95, 75 + Math.round(sessionStepProgressPercent * 0.2)));
    if (activeStage === 'studySteps') return Math.max(55, Math.min(78, 50 + Math.round(sessionStepProgressPercent * 0.25)));
    if (activeStage === 'topicNotes') return 40;
    return isOnStep2 ? 25 : 15;
  })();

  const proximityColor = getProximityColor(overallPercent);
  const proximityStatusText =
    overallPercent >= 95
      ? t.stepper.doneLabel
      : overallPercent >= 75
        ? t.stepper.closeLabel
        : overallPercent >= 35
          ? t.stepper.midLabel
          : t.stepper.farLabel;

  return (
    <nav
      aria-label={t.stepper.ariaLabel}
      className="no-print border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 sm:px-6 py-2"
    >
      <div className="max-w-6xl mx-auto space-y-2">
        {/* Clickable Stage Track + Proximity Status */}
        <div className="flex items-center justify-between gap-3">
          <ol className="flex items-center gap-1.5 overflow-x-auto pb-0.5 min-w-0">
            {STAGE_LIST.map((stage, idx) => {
              const isActive = activeStage === stage.id;
              const isCompleted =
                stage.order < activeOrder ||
                stage.order < maxReachedOrder ||
                (stage.id === 'wrapUp' && isSessionFinished && !isActive);

              const isUnlocked =
                stage.order <= maxReachedOrder ||
                (hasActiveSession && (stage.id === 'studySteps' || stage.id === 'quiz')) ||
                (isSessionFinished && stage.id === 'wrapUp');

              return (
                <React.Fragment key={stage.id}>
                  <li className="shrink-0">
                    <button
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => onSelectStage(stage.id)}
                      aria-current={isActive ? 'step' : undefined}
                      style={
                        isActive
                          ? {
                              backgroundColor: proximityColor,
                              borderColor: proximityColor,
                              color: '#FFFFFF',
                            }
                          : undefined
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono border rounded-[2px] whitespace-nowrap shrink-0 transition-colors ${
                        isActive
                          ? 'font-semibold cursor-pointer'
                          : isCompleted
                            ? 'bg-[var(--bg-surface)] border-[var(--accent-pass)] text-[var(--text-primary)] hover:opacity-90 cursor-pointer'
                            : isUnlocked
                              ? 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer'
                              : 'bg-transparent border-transparent text-[var(--text-muted)] opacity-50 cursor-not-allowed'
                      }`}
                    >
                      {isCompleted && !isActive && (
                        <Check
                          className="w-3 h-3 text-[var(--accent-pass)] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{stageLabels[stage.id]}</span>
                    </button>
                  </li>
                  {idx < STAGE_LIST.length - 1 && (
                    <li
                      aria-hidden="true"
                      className="text-[var(--text-muted)] text-xs font-mono px-0.5 select-none"
                    >
                      →
                    </li>
                  )}
                </React.Fragment>
              );
            })}
          </ol>

          <div className="hidden sm:flex items-center gap-2 shrink-0 font-mono text-[11px] tabular-nums">
            <span
              className="inline-block w-2 h-2 rounded-[1px]"
              style={{ backgroundColor: proximityColor }}
              aria-hidden="true"
            />
            <span className="font-semibold" style={{ color: proximityColor }}>
              {proximityStatusText}
            </span>
            <span className="text-[var(--text-muted)]">{overallPercent}%</span>
          </div>
        </div>

        {/* Color-Coded Distance/Progress Bar */}
        <div
          className="h-2 w-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-[2px] overflow-hidden"
          role="progressbar"
          aria-valuenow={overallPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.stepper.ariaLabel}
        >
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${overallPercent}%`,
              backgroundColor: proximityColor,
            }}
          />
        </div>
      </div>
    </nav>
  );
};
