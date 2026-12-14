import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PacingMode, SubjectCategory } from '../types/study';

interface Screen2SubjectDurationProps {
  subjectCategory: SubjectCategory;
  customSubject: string;
  pacingMode: PacingMode;
  onSelectSubject: (subject: SubjectCategory) => void;
  onChangeCustomSubject: (val: string) => void;
  onSelectPacing: (mode: PacingMode) => void;
  onBack: () => void;
  onContinue: () => void;
}

const SUBJECTS: Array<{ id: SubjectCategory; title: string; subtitle: string }> = [
  { id: 'IPA', title: 'IPA', subtitle: 'Biology, Physics, Chemistry' },
  { id: 'IPS', title: 'IPS', subtitle: 'Economics, History, Geography' },
  { id: 'Bahasa', title: 'Bahasa', subtitle: 'Indonesian, English, Literature' },
  { id: 'Matematika', title: 'Matematika', subtitle: 'Algebra, Calculus, Geometry' },
];

const MORE_SUBJECTS = ['Coding / CS', 'Sejarah', 'Akuntansi', 'Seni & Desain', 'Umum / All'];

const PACING_MODES: Array<{
  id: PacingMode;
  title: string;
  badge: string;
  description: string;
}> = [
  {
    id: 'sprint',
    title: '10–15 min · Sprint',
    badge: 'Focus / ADHD',
    description:
      '1 idea per card (max 50 words), hides upcoming steps, and triggers a 30s recall check every 3 steps.',
  },
  {
    id: 'balanced',
    title: '25 min · Balanced',
    badge: 'Standard Session',
    description:
      'Core concept with bolded key terms and formulas, visual diagram, and one comprehension check.',
  },
  {
    id: 'deep',
    title: '45+ min · Deep Dive',
    badge: 'Exam Mastery',
    description:
      'Full derivations, edge cases, multi-variable nuances, and high-frequency exam traps.',
  },
];

export const Screen2SubjectDuration: React.FC<Screen2SubjectDurationProps> = ({
  subjectCategory,
  customSubject,
  pacingMode,
  onSelectSubject,
  onChangeCustomSubject,
  onSelectPacing,
  onBack,
  onContinue,
}) => {
  const isCustomActive = !['IPA', 'IPS', 'Bahasa', 'Matematika'].includes(subjectCategory);

  return (
    <main className="min-h-[calc(100vh-3.25rem)] px-4 sm:px-8 py-8 max-w-4xl mx-auto flex flex-col justify-between">
      <div className="space-y-9 my-auto">
        <section className="space-y-5">
          <div className="text-center space-y-1.5">
            <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
              Step 2 of 3
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
              What will you learn?
            </h1>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3"
            role="group"
            aria-label="Subject category"
          >
            {SUBJECTS.map((subj) => {
              const active = subjectCategory === subj.id && !customSubject.trim();
              return (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => {
                    onChangeCustomSubject('');
                    onSelectSubject(subj.id);
                  }}
                  className={`p-3.5 sm:p-4 text-center border rounded-[2px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <div className="font-display text-lg sm:text-xl font-bold">{subj.title}</div>
                  <div
                    className={`hidden sm:block text-[11px] mt-1 ${
                      active ? 'text-white/85' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {subj.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {MORE_SUBJECTS.map((label) => {
                const active = customSubject === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      onChangeCustomSubject(label);
                      onSelectSubject(label);
                    }}
                    className={`px-2.5 py-1 text-xs border rounded-[2px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)] text-[var(--accent-primary)] font-medium'
                        : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <label
                htmlFor="custom-subject-input"
                className="text-xs font-medium text-[var(--text-muted)] shrink-0"
              >
                Or any subject:
              </label>
              <input
                id="custom-subject-input"
                type="text"
                value={customSubject}
                onChange={(e) => {
                  onChangeCustomSubject(e.target.value);
                  if (e.target.value.trim()) {
                    onSelectSubject(e.target.value.trim());
                  } else {
                    onSelectSubject('IPA');
                  }
                }}
                placeholder="e.g., Linear Algebra, Python, Constitutional Law, Kedokteran"
                className={`flex-1 px-3 py-2 text-sm bg-[var(--bg-surface)] border rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] ${
                  isCustomActive ? 'border-[var(--accent-primary)]' : 'border-[var(--border-hairline)]'
                }`}
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 pt-6 border-t border-[var(--border-hairline)]">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] text-center">
            How long?
          </h2>

          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            role="radiogroup"
            aria-label="Study duration and pacing"
          >
            {PACING_MODES.map((mode) => {
              const active = pacingMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectPacing(mode.id)}
                  className={`p-4 text-left border rounded-[2px] transition-colors flex flex-col justify-between gap-2.5 cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="font-mono text-[11px] text-[var(--text-muted)]">
                      {mode.badge}
                    </div>
                    <div className="font-display text-base font-bold text-[var(--text-primary)] tabular-nums">
                      {mode.title}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      {mode.description}
                    </p>
                  </div>
                  <div
                    className={`font-mono text-xs font-medium ${
                      active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {active ? 'Selected' : 'Select mode'}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <div className="pt-8 mt-6 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] transition-colors cursor-pointer"
        >
          <span>Next</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </main>
  );
};
