import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpenCheck, GraduationCap, Lock, UserCheck } from 'lucide-react';
import { AppLanguage, DemoUser, UserRole } from '../types/study';
import { getTranslations } from '../i18n/translations';

interface Screen0AuthProps {
  language: AppLanguage;
  currentUser: DemoUser | null;
  hasActiveSession: boolean;
  onUnlock: (user: DemoUser) => void;
  onReturnToSession?: () => void;
}

export const Screen0Auth: React.FC<Screen0AuthProps> = ({
  language,
  currentUser,
  hasActiveSession,
  onUnlock,
  onReturnToSession,
}) => {
  const t = getTranslations(language);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(currentUser?.role || 'student');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (mode === 'signup' && !trimmedName) {
      setError(t.auth.validationMissingName);
      return;
    }
    if (!trimmedEmail) {
      setError(t.auth.validationMissingEmail);
      return;
    }
    if (!password.trim()) {
      setError(t.auth.validationMissingPassword);
      return;
    }

    const derivedName =
      trimmedName ||
      trimmedEmail.split('@')[0]?.replace(/[._-]+/g, ' ') ||
      (role === 'teacher' ? t.common.teacher : t.common.student);

    onUnlock({
      name: derivedName.charAt(0).toUpperCase() + derivedName.slice(1),
      email: trimmedEmail,
      role,
      loggedInAt: Date.now(),
    });
  };

  const handleQuickDemo = (demoRole: UserRole) => {
    setError(null);
    const demoUser: DemoUser =
      demoRole === 'teacher'
        ? {
            name: language === 'zh' ? '林老师 (演示)' : language === 'id' ? 'Ibu Sari (Demo)' : 'Prof. Sari (Demo)',
            email: 'teacher.demo@studium.ai',
            role: 'teacher',
            loggedInAt: Date.now(),
          }
        : {
            name: language === 'zh' ? '陈明 (演示)' : language === 'id' ? 'Raka (Demo)' : 'Alex (Demo)',
            email: 'student.demo@studium.ai',
            role: 'student',
            loggedInAt: Date.now(),
          };
    onUnlock(demoUser);
  };

  return (
    <main className="min-h-[calc(100vh-3.5rem)] px-4 sm:px-8 py-8 sm:py-12 max-w-xl mx-auto flex flex-col justify-center">
      {onReturnToSession && (
        <div className="mb-4">
          <button
            type="button"
            onClick={onReturnToSession}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{hasActiveSession ? t.common.returnToSession : t.common.back}</span>
          </button>
        </div>
      )}

      <section className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>{t.auth.stepTag}</span>
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
            {mode === 'signin' ? t.auth.titleSignIn : t.auth.titleSignUp}
          </h1>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">{t.auth.subtitle}</p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
            className={`py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--bg-surface)]'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.auth.signInTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'border-[var(--accent-primary)] text-[var(--accent-primary)] bg-[var(--bg-surface)]'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.auth.signUpTab}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="auth-name" className="block text-xs font-medium text-[var(--text-primary)]">
              {t.auth.nameLabel}
            </label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.auth.namePlaceholder}
              className="w-full px-3 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="block text-xs font-medium text-[var(--text-primary)]">
              {t.auth.emailLabel}
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className="w-full px-3 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="block text-xs font-medium text-[var(--text-primary)]">
              {t.auth.passwordLabel}
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.auth.passwordPlaceholder}
              className="w-full px-3 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          {/* Role selector */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-medium text-[var(--text-primary)]">{t.auth.roleLabel}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label={t.auth.roleLabel}>
              <button
                type="button"
                role="radio"
                aria-checked={role === 'student'}
                onClick={() => setRole('student')}
                className={`p-3 text-left border rounded-[2px] transition-colors cursor-pointer space-y-1 ${
                  role === 'student'
                    ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="flex items-center gap-2 font-display text-sm font-bold text-[var(--text-primary)]">
                  <GraduationCap className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>{t.auth.studentRoleTitle}</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-snug">
                  {t.auth.studentRoleDesc}
                </p>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={role === 'teacher'}
                onClick={() => setRole('teacher')}
                className={`p-3 text-left border rounded-[2px] transition-colors cursor-pointer space-y-1 ${
                  role === 'teacher'
                    ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="flex items-center gap-2 font-display text-sm font-bold text-[var(--text-primary)]">
                  <BookOpenCheck className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>{t.auth.teacherRoleTitle}</span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] leading-snug">
                  {t.auth.teacherRoleDesc}
                </p>
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-2.5 border border-[var(--accent-fail)] bg-[var(--bg-canvas)] text-xs text-[var(--accent-fail)] rounded-[2px]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 px-4 text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>{mode === 'signin' ? t.auth.submitSignIn : t.auth.submitSignUp}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* One-click Demo Fill */}
          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5">
            <div className="text-center font-mono text-[11px] text-[var(--text-muted)]">
              {t.auth.demoDivider}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickDemo('student')}
                className="py-2.5 px-3 text-xs font-semibold border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-[var(--accent-pass)]" aria-hidden="true" />
                <span>{t.auth.demoStudentBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('teacher')}
                className="py-2.5 px-3 text-xs font-semibold border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <BookOpenCheck className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{t.auth.demoTeacherBtn}</span>
              </button>
            </div>
            <p className="text-center text-[11px] text-[var(--text-muted)]">{t.auth.visualNotice}</p>
          </div>
        </form>
      </section>
    </main>
  );
};
