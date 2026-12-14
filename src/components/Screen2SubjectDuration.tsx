import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AppLanguage, PacingMode, SubjectCategory } from '../types/study';
import { getTranslations } from '../i18n/translations';

interface Screen2SubjectDurationProps {
  language: AppLanguage;
  subjectCategory: SubjectCategory;
  customSubject: string;
  pacingMode: PacingMode;
  onSelectSubject: (subject: SubjectCategory) => void;
  onChangeCustomSubject: (val: string) => void;
  onSelectPacing: (mode: PacingMode) => void;
  onBack: () => void;
  onContinue: () => void;
  hasActiveSession?: boolean;
  onReturnToSession?: () => void;
}

export const Screen2SubjectDuration: React.FC<Screen2SubjectDurationProps> = ({
  language,
  subjectCategory,
  customSubject,
  pacingMode,
  onSelectSubject,
  onChangeCustomSubject,
  onSelectPacing,
  onBack,
  onContinue,
  hasActiveSession,
  onReturnToSession,
}) => {
  const t = getTranslations(language);
  const isCustomActive = !['IPA', 'IPS', 'Bahasa', 'Matematika'].includes(subjectCategory);

  const pacingList: Array<{
    id: PacingMode;
    title: string;
    badge: string;
    description: string;
  }> = [
    { id: 'sprint', ...t.screen2.pacing.sprint },
    { id: 'balanced', ...t.screen2.pacing.balanced },
    { id: 'deep', ...t.screen2.pacing.deep },
  ];

  return (
    <main className="min-h-[calc(100vh-5.5rem)] px-4 sm:px-8 py-8 max-w-4xl mx-auto flex flex-col justify-between">
      <div className="space-y-9 my-auto">
        {hasActiveSession && onReturnToSession ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onReturnToSession}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] rounded-[2px] cursor-pointer"
            >
              <span>{t.common.returnToSession}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <section className="space-y-5">
          <div className="text-center space-y-1.5">
            <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
              {t.screen2.stepTag}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
              {t.screen2.title}
            </h1>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3"
            role="group"
            aria-label={t.screen2.title}
          >
            {t.screen2.subjects.map((subj) => {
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
              {t.screen2.moreSubjects.map((label) => {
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
                {t.screen2.orAnySubject}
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
                placeholder={t.screen2.customSubjectPlaceholder}
                className={`flex-1 px-3 py-2 text-sm bg-[var(--bg-surface)] border rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] ${
                  isCustomActive ? 'border-[var(--accent-primary)]' : 'border-[var(--border-hairline)]'
                }`}
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 pt-6 border-t border-[var(--border-hairline)]">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] text-center">
            {t.screen2.howLongTitle}
          </h2>

          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            role="radiogroup"
            aria-label={t.screen2.howLongTitle}
          >
            {pacingList.map((mode) => {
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
                    {active ? t.screen2.selected : t.screen2.selectMode}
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
          <span>{t.common.back}</span>
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] transition-colors cursor-pointer"
        >
          <span>{t.common.next}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </main>
  );
};
