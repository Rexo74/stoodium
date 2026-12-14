import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  FileText,
  GraduationCap,
  HelpCircle,
  Loader2,
  Share2,
  Sparkles,
} from 'lucide-react';
import { AppLanguage, TeacherMaterialPack } from '../types/study';
import { getTranslations } from '../i18n/translations';
import { generateTeacherMaterial, StatusCallback } from '../utils/apiClient';
import { encodeTeacherAssignmentCode } from '../utils/studyLogic';
import { loadTeacherPacks, saveTeacherPacks } from '../utils/storage';
import { getAllQuickTopicsForTeacher } from '../data/subjectPresets';
import { RichText } from './RichText';

interface TeacherStudioProps {
  language: AppLanguage;
  onStatusNotice: StatusCallback;
  onPreviewInStudentMode: (pack: TeacherMaterialPack) => void;
}

export const TeacherStudio: React.FC<TeacherStudioProps> = ({
  language,
  onStatusNotice,
  onPreviewInStudentMode,
}) => {
  const t = getTranslations(language);

  const [subject, setSubject] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [packs, setPacks] = useState<TeacherMaterialPack[]>(() => loadTeacherPacks());
  const [activePack, setActivePack] = useState<TeacherMaterialPack | null>(() => {
    const existing = loadTeacherPacks();
    return existing[0] ?? null;
  });

  const [copiedType, setCopiedType] = useState<'assignment' | 'code' | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!subject.trim() || !topic.trim()) {
      setError(t.teacher.validationError);
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateTeacherMaterial(
        {
          subject: subject.trim(),
          gradeLevel: gradeLevel.trim() || 'High School / General',
          topic: topic.trim(),
          language,
        },
        onStatusNotice
      );

      const kisiKisiText = result.learningObjectives
        .map((obj, idx) => `${idx + 1}. ${obj}`)
        .join('\n');

      const shareCode = encodeTeacherAssignmentCode({
        subject: subject.trim(),
        gradeLevel: gradeLevel.trim() || undefined,
        topic: topic.trim(),
        kisiKisi: kisiKisiText,
        materi: result.bahanMateri,
      });

      const newPack: TeacherMaterialPack = {
        id: `tp-${Date.now()}`,
        subject: subject.trim(),
        gradeLevel: gradeLevel.trim() || 'General',
        topic: topic.trim(),
        language,
        bahanMateri: result.bahanMateri,
        learningObjectives: result.learningObjectives,
        quizIdeas: result.quizIdeas,
        assignmentPrompt: result.assignmentPrompt,
        shareCode,
        createdAt: Date.now(),
      };

      const nextPacks = [newPack, ...packs].slice(0, 15);
      setPacks(nextPacks);
      setActivePack(newPack);
      saveTeacherPacks(nextPacks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate teaching pack.');
    } finally {
      setIsGenerating(false);
    }
  };

  const formatAssignmentText = (pack: TeacherMaterialPack) => {
    const lines: string[] = [];
    lines.push(`[${pack.subject}${pack.gradeLevel ? ` · ${pack.gradeLevel}` : ''}] ${pack.topic}`);
    lines.push('');
    lines.push(pack.assignmentPrompt);
    lines.push('');
    lines.push(`${t.teacher.objectivesTitle}:`);
    pack.learningObjectives.forEach((obj, idx) => {
      lines.push(`${idx + 1}. ${obj}`);
    });
    lines.push('');
    lines.push(`${t.teacher.bahanMateriTitle}:`);
    lines.push(pack.bahanMateri);
    lines.push('');
    lines.push(`Share Code: ${pack.shareCode}`);
    return lines.join('\n');
  };

  const handleCopy = async (type: 'assignment' | 'code', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <main className="min-h-[calc(100vh-3.5rem)] px-4 sm:px-8 py-8 max-w-5xl mx-auto space-y-8">
      <section className="space-y-2 border-b border-[var(--border-hairline)] pb-5">
        <div className="font-mono text-xs text-[var(--accent-primary)] font-semibold flex items-center gap-1.5">
          <GraduationCap className="w-4 h-4" aria-hidden="true" />
          <span>{t.teacher.studioTag}</span>
        </div>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
          {t.teacher.title}
        </h1>
        <p className="text-sm text-[var(--text-muted)] max-w-2xl leading-relaxed">
          {t.teacher.subtitle}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
        {/* Left: Generator Form & Recent Packs */}
        <div className="space-y-5">
          <form
            onSubmit={handleGenerate}
            className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px] p-4 sm:p-5 space-y-4"
          >
            <div className="space-y-2 pb-3 border-b border-[var(--border-hairline)]">
              <div className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                {t.teacher.quickPresetsLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {getAllQuickTopicsForTeacher(language).map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setSubject(item.subject);
                      setGradeLevel(item.gradeLevel);
                      setTopic(item.topic);
                      setError(null);
                    }}
                    className="px-2.5 py-1.5 text-[11px] font-medium border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer text-left"
                  >
                    {item.subject}: {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="teacher-subject"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                {t.teacher.subjectLabel}
              </label>
              <input
                id="teacher-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={t.teacher.subjectPlaceholder}
                className="w-full px-3 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="teacher-grade"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                {t.teacher.gradeLabel}
              </label>
              <input
                id="teacher-grade"
                type="text"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                placeholder={t.teacher.gradePlaceholder}
                className="w-full px-3 py-2.5 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="teacher-topic"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                {t.teacher.topicLabel}
              </label>
              <textarea
                id="teacher-topic"
                rows={4}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={t.teacher.topicPlaceholder}
                className="w-full p-3 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] resize-y"
              />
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
              disabled={isGenerating}
              className="w-full py-2.5 px-4 text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{t.teacher.generatingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>{t.teacher.generateBtn}</span>
                </>
              )}
            </button>
          </form>

          {packs.length > 0 && (
            <section className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
              <div className="px-4 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono text-xs font-semibold text-[var(--text-muted)]">
                {t.teacher.recentPacksTitle}
              </div>
              <div className="divide-y divide-[var(--border-hairline)] max-h-72 overflow-y-auto">
                {packs.map((pack) => {
                  const isSelected = activePack?.id === pack.id;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => setActivePack(pack)}
                      className={`w-full text-left px-4 py-3 text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--bg-elevated)] border-l-2 border-l-[var(--accent-primary)]'
                          : 'hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <div className="font-mono text-[11px] text-[var(--text-muted)]">
                        {pack.subject} · {pack.gradeLevel}
                      </div>
                      <div className="font-display font-semibold text-[var(--text-primary)] truncate mt-0.5">
                        {pack.topic}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right: Generated Pack Output */}
        <div className="space-y-5">
          {!activePack ? (
            <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px] p-8 text-center space-y-2">
              <FileText className="w-6 h-6 text-[var(--text-muted)] mx-auto" aria-hidden="true" />
              <div className="font-display text-sm font-semibold text-[var(--text-primary)]">
                {t.teacher.title}
              </div>
              <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                {t.teacher.subtitle}
              </p>
            </div>
          ) : (
            <>
              {/* Shareable Assignment Block */}
              <section className="border border-[var(--accent-primary)] bg-[var(--bg-surface)] rounded-[2px] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-mono text-xs font-semibold text-[var(--accent-primary)] flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.teacher.shareBlockTitle}</span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">{t.teacher.shareBlockDesc}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onPreviewInStudentMode(activePack)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.teacher.openInStudentMode}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="p-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[2px] text-xs text-[var(--text-primary)] leading-relaxed">
                  {activePack.assignmentPrompt}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('assignment', formatAssignmentText(activePack))}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] cursor-pointer"
                  >
                    {copiedType === 'assignment' ? (
                      <Check className="w-3.5 h-3.5 text-[var(--accent-pass)]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copiedType === 'assignment' ? t.common.copied : t.teacher.copyAssignmentBtn}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy('code', activePack.shareCode)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] cursor-pointer"
                  >
                    {copiedType === 'code' ? (
                      <Check className="w-3.5 h-3.5 text-[var(--accent-pass)]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedType === 'code' ? t.common.copied : t.teacher.copyCodeBtn}</span>
                  </button>
                </div>
              </section>

              {/* Learning Objectives */}
              {activePack.learningObjectives.length > 0 && (
                <section className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px] p-4 sm:p-5 space-y-2.5">
                  <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {t.teacher.objectivesTitle}
                  </h2>
                  <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-[var(--text-primary)]">
                    {activePack.learningObjectives.map((obj, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {obj}
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* Bahan Materi */}
              <section className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px] p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2.5">
                  <BookOpen className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                  <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {t.teacher.bahanMateriTitle}
                  </h2>
                </div>
                <RichText text={activePack.bahanMateri} className="text-sm" />
              </section>

              {/* Quiz Ideas */}
              {activePack.quizIdeas.length > 0 && (
                <section className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2.5">
                    <HelpCircle className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                    <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                      {t.teacher.quizIdeasTitle}
                    </h2>
                  </div>

                  <div className="space-y-4">
                    {activePack.quizIdeas.map((q, qIdx) => (
                      <div
                        key={qIdx}
                        className="p-3.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] rounded-[2px] space-y-2"
                      >
                        <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                          <span className="font-mono text-[var(--accent-primary)] mr-1.5">
                            Q{qIdx + 1}.
                          </span>
                          <RichText text={q.question} className="inline" />
                        </div>
                        <ul className="space-y-1 text-xs text-[var(--text-muted)]">
                          {q.options.map((opt, oIdx) => {
                            const isCorrect = oIdx === q.correctIndex;
                            return (
                              <li
                                key={oIdx}
                                className={
                                  isCorrect
                                    ? 'text-[var(--accent-pass)] font-semibold'
                                    : undefined
                                }
                              >
                                {String.fromCharCode(65 + oIdx)}. {opt}
                              </li>
                            );
                          })}
                        </ul>
                        <div className="pt-1.5 border-t border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                          <span className="font-semibold text-[var(--text-primary)]">
                            {t.teacher.answerLabel}{' '}
                          </span>
                          {String.fromCharCode(65 + q.correctIndex)} — {q.explanation}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
};
