import React from 'react';
import { ArrowRight, Play, Search } from 'lucide-react';
import { AppLanguage, Deck, LearningStyle, StudySession } from '../types/study';
import { getTranslations } from '../i18n/translations';

interface Screen1LearningStyleProps {
  language: AppLanguage;
  learningStyleInput: string;
  preferredStyle: LearningStyle;
  onChangeInput: (val: string) => void;
  onSelectChip: (style: LearningStyle, label: string) => void;
  onStart: () => void;
  resumeSession: StudySession | null;
  onResumeSession: () => void;
  hasActiveSession?: boolean;
  onReturnToSession?: () => void;
  sampleDecks: Deck[];
  onLaunchSampleDeck: (deck: Deck) => void;
}

const STYLE_KEYS: LearningStyle[] = ['Hands-On', 'Visual', 'Analogy', 'Exam Drill'];

export const Screen1LearningStyle: React.FC<Screen1LearningStyleProps> = ({
  language,
  learningStyleInput,
  preferredStyle,
  onChangeInput,
  onSelectChip,
  onStart,
  resumeSession,
  onResumeSession,
  hasActiveSession,
  onReturnToSession,
  sampleDecks,
  onLaunchSampleDeck,
}) => {
  const t = getTranslations(language);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart();
  };

  return (
    <main className="min-h-[calc(100vh-7.5rem)] flex flex-col justify-between px-4 sm:px-8 pt-6 pb-8 sm:py-8 max-w-4xl mx-auto">
      <div className="space-y-8 flex-1 flex flex-col justify-center">
        {hasActiveSession && onReturnToSession ? (
          <section className="flex justify-end">
            <button
              type="button"
              onClick={onReturnToSession}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] rounded-[2px] cursor-pointer"
            >
              <span>{t.common.returnToSession}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </section>
        ) : null}

        {resumeSession && !resumeSession.isFinished && (
          <section
            aria-label={t.screen1.resumePrefix}
            className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[2px]"
          >
            <div className="space-y-1">
              <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                {t.screen1.savedSessionTag(
                  resumeSession.currentRoundIndex + 1,
                  resumeSession.currentStepIndex + 1,
                  resumeSession.deck.rounds[resumeSession.currentRoundIndex]?.steps.length ?? 1
                )}
              </div>
              <div className="font-display text-sm font-semibold text-[var(--text-primary)]">
                {t.screen1.resumePrefix}: {resumeSession.deck.deckTitle}
              </div>
            </div>
            <button
              type="button"
              onClick={onResumeSession}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <span>{t.screen1.continueBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </section>
        )}

        <section className="py-4 sm:py-8 max-w-xl mx-auto w-full text-center space-y-6">
          <div className="space-y-2">
            <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
              {t.screen1.stepTag}
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
              {t.screen1.title}
            </h1>
            <p className="text-xs text-[var(--text-muted)] pt-0.5">{t.screen1.motivationLine}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="border-b-2 border-[var(--border-hairline)] focus-within:border-[var(--accent-primary)] transition-colors pb-2.5 flex items-center gap-3 text-left">
              <Search className="w-5 h-5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
              <label htmlFor="learning-style-input" className="sr-only">
                {t.screen1.title}
              </label>
              <input
                id="learning-style-input"
                type="text"
                value={learningStyleInput}
                onChange={(e) => onChangeInput(e.target.value)}
                placeholder={t.screen1.inputPlaceholder}
                className="w-full bg-transparent text-base sm:text-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
            </div>

            <div
              className="flex flex-wrap justify-center gap-2"
              role="group"
              aria-label={t.screen1.title}
            >
              {STYLE_KEYS.map((style) => {
                const label = t.screen1.chips[style];
                const isSelected = preferredStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => onSelectChip(style, label)}
                    className={`px-3 py-2 text-xs font-medium border rounded-[2px] whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                        : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex justify-center">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2.5 px-8 py-3 text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white border border-[var(--accent-primary)] rounded-[2px] whitespace-nowrap transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{t.screen1.startBtn}</span>
              </button>
            </div>
          </form>
        </section>
      </div>

      <section className="pt-6 border-t border-[var(--border-hairline)] mt-8 space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xs font-semibold text-[var(--text-muted)]">
            {t.screen1.sampleHeader}
          </h2>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {t.screen1.worksOffline}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {sampleDecks.map((deck) => {
            const stepCount = deck.rounds.reduce((sum, r) => sum + r.steps.length, 0);
            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => onLaunchSampleDeck(deck)}
                className="text-left p-3.5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] rounded-[2px] transition-colors flex flex-col justify-between gap-2.5 cursor-pointer"
              >
                <div className="space-y-1">
                  <div className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                    {deck.subjectCategory} · {deck.rounds.length} {t.screen1.roundsLabel} · {stepCount} {t.screen1.stepsLabel}
                  </div>
                  <div className="font-display text-sm font-semibold text-[var(--text-primary)] leading-snug">
                    {deck.deckTitle}
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)]">
                  <span>{t.screen1.openDeck}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
};
