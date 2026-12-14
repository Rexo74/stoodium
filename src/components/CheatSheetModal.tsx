import React, { useState } from 'react';
import { Check, Copy, Printer, X } from 'lucide-react';
import { AppLanguage, StudySession } from '../types/study';
import { formatCheatSheetText } from '../utils/studyLogic';
import { getTranslations } from '../i18n/translations';
import { RichText } from './RichText';

interface CheatSheetModalProps {
  language: AppLanguage;
  isOpen: boolean;
  onClose: () => void;
  session: StudySession;
}

export const CheatSheetModal: React.FC<CheatSheetModalProps> = ({
  language,
  isOpen,
  onClose,
  session,
}) => {
  const t = getTranslations(language);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatCheatSheetText(session));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-0 sm:p-6 print:p-0 print:bg-white print:static"
      role="dialog"
      aria-modal="true"
      aria-label={t.drawers.cheatSheetTitle}
    >
      <div className="print-only-sheet w-full max-w-4xl max-h-screen sm:max-h-[90vh] bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[2px] flex flex-col">
        <div className="no-print h-12 px-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3 shrink-0">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            {t.drawers.cheatSheetTitle}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[var(--accent-pass)]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? t.common.copied : t.drawers.copyText}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.drawers.printPdf}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-[2px] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          <div className="border-b border-[var(--border-hairline)] pb-4 space-y-1">
            <div className="font-mono text-xs text-[var(--text-muted)]">
              {session.subjectCategory} · {session.pacingMode.toUpperCase()} · {t.drawers.summarySubtitle}
            </div>
            <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              {session.deck.deckTitle}
            </h1>
          </div>

          {session.deck.rounds.map((round) => (
            <section key={round.roundNumber} className="space-y-4">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)] border-b border-[var(--border-hairline)] pb-1 tabular-nums">
                {round.roundNumber}. {round.roundTitle}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {round.steps.map((step) => {
                  const outcome = session.outcomes[step.id];
                  return (
                    <article
                      key={step.id}
                      className="p-4 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[2px] space-y-2.5 break-inside-avoid"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                          {step.headline}
                        </h3>
                        <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                          {outcome?.status === 'passed_first_try'
                            ? t.workspace.pass
                            : outcome?.status === 'needed_retry'
                              ? t.workspace.retry
                              : '—'}
                        </span>
                      </div>

                      <div className="font-mono text-[11px] text-[var(--text-muted)]">
                        {t.workspace.kisiPrefix}
                        {step.kisiKisiTarget}
                      </div>

                      <pre className="p-2.5 font-mono text-[11px] leading-snug bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[2px] overflow-x-auto whitespace-pre-wrap text-[var(--text-primary)]">
                        {step.visualOverview}
                      </pre>

                      <RichText text={step.body} className="text-xs" />

                      <div className="pt-2 border-t border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {t.drawers.keyCheckPrefix}
                        </span>
                        {step.check.options[step.check.correctIndex] || step.check.options[0] || ''}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
