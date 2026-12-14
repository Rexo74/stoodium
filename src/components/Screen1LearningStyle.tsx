import React from 'react';
import { ArrowRight, Play, Search } from 'lucide-react';
import { Deck, LearningStyle, StudySession } from '../types/study';

interface Screen1LearningStyleProps {
  learningStyleInput: string;
  preferredStyle: LearningStyle;
  onChangeInput: (val: string) => void;
  onSelectChip: (style: LearningStyle, label: string) => void;
  onStart: () => void;
  resumeSession: StudySession | null;
  onResumeSession: () => void;
  sampleDecks: Deck[];
  onLaunchSampleDeck: (deck: Deck) => void;
}

const QUICK_CHIPS: Array<{ style: LearningStyle; label: string }> = [
  { style: 'Hands-On', label: 'Hands-On / Praktek' },
  { style: 'Visual', label: 'Visual / Diagram' },
  { style: 'Analogy', label: 'Analogy / Story' },
  { style: 'Exam Drill', label: 'Exam Drill / Latihan Soal' },
];

export const Screen1LearningStyle: React.FC<Screen1LearningStyleProps> = ({
  learningStyleInput,
  preferredStyle,
  onChangeInput,
  onSelectChip,
  onStart,
  resumeSession,
  onResumeSession,
  sampleDecks,
  onLaunchSampleDeck,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart();
  };

  return (
    <main className="min-h-[calc(100vh-3.25rem)] flex flex-col justify-between px-4 sm:px-8 py-6 sm:py-10 max-w-4xl mx-auto">
      <div className="space-y-8 flex-1 flex flex-col justify-center">
        {resumeSession && !resumeSession.isFinished && (
          <section
            aria-label="Resume unfinished session"
            className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[2px]"
          >
            <div className="space-y-1">
              <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                Saved Session · Round {resumeSession.currentRoundIndex + 1}, Step{' '}
                {resumeSession.currentStepIndex + 1} of{' '}
                {resumeSession.deck.rounds[resumeSession.currentRoundIndex]?.steps.length ?? 1}
              </div>
              <div className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Resume: {resumeSession.deck.deckTitle}
              </div>
            </div>
            <button
              type="button"
              onClick={onResumeSession}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </section>
        )}

        <section className="py-4 sm:py-8 max-w-xl mx-auto w-full text-center space-y-6">
          <div className="space-y-2">
            <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
              Step 1 of 3
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
              How do you learn?
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="border-b-2 border-[var(--border-hairline)] focus-within:border-[var(--accent-primary)] transition-colors pb-2.5 flex items-center gap-3 text-left">
              <Search className="w-5 h-5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
              <label htmlFor="learning-style-input" className="sr-only">
                How do you prefer to learn?
              </label>
              <input
                id="learning-style-input"
                type="text"
                value={learningStyleInput}
                onChange={(e) => onChangeInput(e.target.value)}
                placeholder="Example: I like to learn by listening"
                className="w-full bg-transparent text-base sm:text-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
            </div>

            <div
              className="flex flex-wrap justify-center gap-2"
              role="group"
              aria-label="Learning style quick picks"
            >
              {QUICK_CHIPS.map((chip) => {
                const isSelected = preferredStyle === chip.style;
                return (
                  <button
                    key={chip.style}
                    type="button"
                    onClick={() => onSelectChip(chip.style, chip.label)}
                    className={`px-3 py-2 text-xs font-medium border rounded-[2px] whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                        : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                    }`}
                  >
                    {chip.label}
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
                <span>Start</span>
              </button>
            </div>
          </form>
        </section>
      </div>

      <section className="pt-6 border-t border-[var(--border-hairline)] mt-8 space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-xs font-semibold text-[var(--text-muted)]">
            Try an Instant Sample Deck
          </h2>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            Works offline
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
                    {deck.subjectCategory} · {deck.rounds.length} Rounds · {stepCount} Steps
                  </div>
                  <div className="font-display text-sm font-semibold text-[var(--text-primary)] leading-snug">
                    {deck.deckTitle}
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)]">
                  <span>Open Deck</span>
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
