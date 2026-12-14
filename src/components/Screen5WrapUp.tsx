import React from 'react';
import { CheckCircle2, FileText, RotateCcw, Target, AlertCircle } from 'lucide-react';
import { StudySession } from '../types/study';
import { getSessionMasteryStats } from '../utils/studyLogic';

interface Screen5WrapUpProps {
  session: StudySession;
  onDrillWeakSteps: () => void;
  onOpenCheatSheet: () => void;
  onNewSession: () => void;
}

export const Screen5WrapUp: React.FC<Screen5WrapUpProps> = ({
  session,
  onDrillWeakSteps,
  onOpenCheatSheet,
  onNewSession,
}) => {
  const stats = getSessionMasteryStats(session.deck, session.outcomes);
  const hasWeakSteps = stats.retryCount > 0 || stats.unattemptedCount > 0;

  return (
    <main className="min-h-[calc(100vh-3.5rem)] px-4 sm:px-8 py-8 max-w-4xl mx-auto space-y-8">
      <section className="space-y-2 border-b border-[var(--border-hairline)] pb-6">
        <div className="font-mono text-xs text-[var(--text-muted)]">
          Session Complete · {session.subjectCategory}
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
          {session.deck.deckTitle}
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Review your kisi-kisi mastery below and drill any weak steps before closing.
        </p>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label="Session summary metrics">
        <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
          <div className="font-mono text-xs text-[var(--text-muted)]">First-Try Accuracy</div>
          <div className="font-display text-3xl font-bold text-[var(--text-primary)] mt-1 tabular-nums">
            {stats.accuracyPercent}%
          </div>
        </div>

        <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
          <div className="font-mono text-xs text-[var(--text-muted)]">Passed First Try</div>
          <div className="font-display text-3xl font-bold text-[var(--accent-pass)] mt-1 tabular-nums">
            {stats.firstTryCount} / {stats.total}
          </div>
        </div>

        <div className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
          <div className="font-mono text-xs text-[var(--text-muted)]">Needed Retry</div>
          <div className="font-display text-3xl font-bold text-[var(--accent-warn)] mt-1 tabular-nums">
            {stats.retryCount}
          </div>
        </div>
      </section>

      {/* Action Bar */}
      <section className="flex flex-wrap items-center gap-3">
        {hasWeakSteps && (
          <button
            type="button"
            onClick={onDrillWeakSteps}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] transition-colors cursor-pointer"
          >
            <Target className="w-4 h-4" aria-hidden="true" />
            <span>Drill Weak Steps Only ({stats.retryCount + stats.unattemptedCount})</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenCheatSheet}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer"
        >
          <FileText className="w-4 h-4" aria-hidden="true" />
          <span>Export Cheat Sheet</span>
        </button>

        <button
          type="button"
          onClick={onNewSession}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Start New Topic</span>
        </button>
      </section>

      {/* Kisi-Kisi Checklist */}
      <section className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Kisi-Kisi Mastery Checklist
          </h2>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {stats.items.map((item, idx) => {
            const passedFirst = item.status === 'passed_first_try';
            return (
              <div
                key={item.step.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    Round {item.roundNumber} · Item {idx + 1}
                  </div>
                  <div className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    {item.step.headline}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {item.step.kisiKisiTarget}
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2 font-mono text-xs font-semibold">
                  {passedFirst ? (
                    <span className="inline-flex items-center gap-1.5 text-[var(--accent-pass)]">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Passed First Try</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[var(--accent-warn)]">
                      <AlertCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Needed Retry ({item.attempts} tries)</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
