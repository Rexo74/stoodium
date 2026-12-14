import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  FileUp,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react';
import { cleanRawNotes, decodeTeacherAssignmentCode } from '../utils/studyLogic';
import { extractMediaText, StatusCallback } from '../utils/apiClient';
import { AppLanguage, SubjectCategory } from '../types/study';
import { getTranslations } from '../i18n/translations';
import { getPresetsForSubject, SubjectPreset } from '../data/subjectPresets';

interface Screen3TopicMateriProps {
  language: AppLanguage;
  subjectCategory: SubjectCategory;
  subtopic: string;
  kisiKisi: string;
  materi: string;
  isGenerating: boolean;
  errorMessage: string | null;
  onChangeSubject?: (subject: SubjectCategory) => void;
  onChangeSubtopic: (val: string) => void;
  onChangeKisiKisi: (val: string) => void;
  onChangeMateri: (val: string) => void;
  onBack: () => void;
  onGenerate: () => void;
  onCancelGenerate: () => void;
  onStatusNotice: StatusCallback;
  hasActiveSession?: boolean;
  onReturnToSession?: () => void;
}

const MAX_PDF_BYTES = 3 * 1024 * 1024;
const MAX_RAW_IMAGE_BYTES = 3.2 * 1024 * 1024;

function inferMimeType(file: File): string {
  if (file.type) return file.type;
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf')) return 'application/pdf';
  if (name.endsWith('.png')) return 'image/png';
  if (name.endsWith('.webp')) return 'image/webp';
  if (name.endsWith('.heic') || name.endsWith('.heif')) return 'image/heic';
  if (name.endsWith('.txt') || name.endsWith('.md')) return 'text/plain';
  return 'image/jpeg';
}

function readFileAsBase64(file: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIndex = result.indexOf(',');
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

async function compressImageForUpload(
  file: File
): Promise<{ mimeType: string; base64Data: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode image.'));
      el.src = objectUrl;
    });

    const maxDim = 1600;
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      const scale = maxDim / Math.max(width, height);
      width = Math.max(1, Math.round(width * scale));
      height = Math.max(1, Math.round(height * scale));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas unavailable.');
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.82)
    );
    if (!blob) {
      throw new Error('Image compression failed.');
    }

    const base64Data = await readFileAsBase64(blob);
    return { mimeType: 'image/jpeg', base64Data };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export const Screen3TopicMateri: React.FC<Screen3TopicMateriProps> = ({
  language,
  subjectCategory,
  subtopic,
  kisiKisi,
  materi,
  isGenerating,
  errorMessage,
  onChangeSubject,
  onChangeSubtopic,
  onChangeKisiKisi,
  onChangeMateri,
  onBack,
  onGenerate,
  onCancelGenerate,
  onStatusNotice,
  hasActiveSession,
  onReturnToSession,
}) => {
  const t = getTranslations(language);
  const [extractingField, setExtractingField] = useState<'kisi-kisi' | 'materi' | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [assignmentRaw, setAssignmentRaw] = useState('');
  const [assignmentStatus, setAssignmentStatus] = useState<string | null>(null);
  const kisiFileRef = useRef<HTMLInputElement>(null);
  const materiFileRef = useRef<HTMLInputElement>(null);

  const handleLoadAssignment = () => {
    const trimmed = assignmentRaw.trim();
    if (!trimmed) return;
    const decoded = decodeTeacherAssignmentCode(trimmed);
    if (decoded) {
      if (decoded.subject && onChangeSubject) {
        onChangeSubject(decoded.subject);
      }
      if (decoded.topic) {
        onChangeSubtopic(decoded.topic);
      }
      if (decoded.kisiKisi) {
        onChangeKisiKisi(decoded.kisiKisi);
      }
      if (decoded.materi) {
        onChangeMateri(decoded.materi);
      }
      setAssignmentStatus(t.screen3.assignmentApplied);
    } else {
      onChangeMateri(materi ? `${materi}\n\n${trimmed}` : trimmed);
      setAssignmentStatus(t.screen3.assignmentInvalid);
    }
  };

  const handleFileUpload = async (
    file: File | undefined,
    targetField: 'kisi-kisi' | 'materi'
  ) => {
    if (!file) return;
    setLocalError(null);
    setExtractingField(targetField);

    try {
      const mime = inferMimeType(file);
      const lowerName = file.name.toLowerCase();

      if (
        mime.startsWith('text/') ||
        lowerName.endsWith('.txt') ||
        lowerName.endsWith('.md')
      ) {
        const text = (await file.text()).trim();
        if (!text) {
          throw new Error('The selected text file is empty.');
        }
        if (targetField === 'kisi-kisi') {
          onChangeKisiKisi(kisiKisi ? `${kisiKisi}\n${text}` : text);
        } else {
          onChangeMateri(materi ? `${materi}\n\n${text}` : text);
        }
        return;
      }

      let uploadMime = mime;
      let base64Data = '';

      const isPdf = mime === 'application/pdf' || lowerName.endsWith('.pdf');
      const isImage =
        mime.startsWith('image/') ||
        /\.(png|jpe?g|webp|gif|heic|heif)$/i.test(lowerName);

      if (isPdf) {
        if (file.size > MAX_PDF_BYTES) {
          throw new Error(
            'PDF is over 3 MB. Please upload a smaller PDF (under 3 MB) or screenshots of the key pages.'
          );
        }
        base64Data = await readFileAsBase64(file);
      } else if (isImage) {
        try {
          const compressed = await compressImageForUpload(file);
          uploadMime = compressed.mimeType;
          base64Data = compressed.base64Data;
        } catch {
          if (file.size > MAX_RAW_IMAGE_BYTES) {
            throw new Error(
              'Image could not be compressed and exceeds 3 MB. Please try a JPG/PNG screenshot.'
            );
          }
          base64Data = await readFileAsBase64(file);
        }
      } else {
        throw new Error('Unsupported file type. Upload an image (JPG, PNG, HEIC), PDF, or TXT/MD file.');
      }

      const extracted = await extractMediaText(
        {
          mimeType: uploadMime,
          base64Data,
          targetField,
          language,
        },
        onStatusNotice
      );

      if (!extracted.trim()) {
        throw new Error('No readable text was found in that file.');
      }

      if (targetField === 'kisi-kisi') {
        onChangeKisiKisi(kisiKisi ? `${kisiKisi}\n${extracted}` : extracted);
      } else {
        onChangeMateri(materi ? `${materi}\n\n${extracted}` : extracted);
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not extract text from file.');
    } finally {
      setExtractingField(null);
    }
  };

  const handleCleanNotes = () => {
    onChangeMateri(cleanRawNotes(materi));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate();
  };

  const presets = getPresetsForSubject(subjectCategory, language);

  const handleApplyPreset = (preset: SubjectPreset) => {
    setLocalError(null);
    onChangeSubtopic(preset.subtopic);
    onChangeKisiKisi(preset.kisiKisi);
    onChangeMateri(preset.materi);
  };

  const combinedError = errorMessage || localError;

  const subtopicExample =
    presets[0]?.subtopic ||
    (subjectCategory === 'IPA'
      ? 'Biologi: Sel & Virus'
      : subjectCategory === 'IPS'
        ? 'Microeconomics: Supply & Demand'
        : subjectCategory === 'Matematika'
          ? 'Persamaan Kuadrat & Grafik'
          : subjectCategory === 'Coding / CS'
            ? 'Python Loops & Functions'
            : subjectCategory === 'Bahasa'
              ? 'Teks Argumentasi & Kalimat Efektif'
              : `${subjectCategory}: Core Concepts`);

  return (
    <main className="min-h-[calc(100vh-5.5rem)] px-4 sm:px-8 py-8 max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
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

        <div className="text-center space-y-1.5">
          <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            {t.screen3.stepTag}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
            {subjectCategory}
          </h1>
          <p className="text-xs text-[var(--text-muted)]">{t.screen3.subtitle}</p>
        </div>

        {/* Pre-Made Subject Prompts */}
        {presets.length > 0 && (
          <section
            aria-label={t.screen3.presetsTitle(subjectCategory)}
            className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px] p-4 space-y-3"
          >
            <div className="space-y-0.5">
              <div className="font-display text-xs sm:text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                <span>{t.screen3.presetsTitle(subjectCategory)}</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">{t.screen3.presetsDesc}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {presets.map((preset) => {
                const isSelected = subtopic.trim() === preset.subtopic.trim();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className={`text-left p-3 border rounded-[2px] transition-colors cursor-pointer space-y-1 ${
                      isSelected
                        ? 'bg-[var(--bg-elevated)] border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                        {preset.label}
                      </span>
                      {isSelected && (
                        <span className="font-mono text-[10px] font-semibold text-[var(--accent-primary)] shrink-0">
                          {t.screen3.presetApplied}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] line-clamp-2 leading-snug">
                      {preset.subtopic}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Teacher Assignment Code / Text Import Box */}
        <section className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
          <button
            type="button"
            onClick={() => setAssignmentOpen((v) => !v)}
            aria-expanded={assignmentOpen}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <ClipboardPaste className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
              <span className="font-display text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                {t.screen3.assignmentBoxTitle}
              </span>
            </div>
            {assignmentOpen ? (
              <ChevronUp className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            )}
          </button>

          {assignmentOpen && (
            <div className="px-4 pb-4 pt-2 border-t border-[var(--border-hairline)] space-y-2.5 bg-[var(--bg-canvas)]">
              <p className="text-xs text-[var(--text-muted)]">{t.screen3.assignmentBoxDesc}</p>
              <textarea
                rows={3}
                value={assignmentRaw}
                onChange={(e) => {
                  setAssignmentRaw(e.target.value);
                  setAssignmentStatus(null);
                }}
                placeholder={t.screen3.assignmentPlaceholder}
                className="w-full p-2.5 text-xs font-mono bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] resize-y"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                {assignmentStatus ? (
                  <span className="text-xs text-[var(--accent-pass)] font-medium">
                    {assignmentStatus}
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  disabled={!assignmentRaw.trim()}
                  onClick={handleLoadAssignment}
                  className="px-3.5 py-2 text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] disabled:opacity-50 cursor-pointer"
                >
                  {t.screen3.applyAssignment}
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
          <div className="p-4 border-b border-[var(--border-hairline)] flex items-center gap-3">
            <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
            <label htmlFor="subtopic-input" className="sr-only">
              {subjectCategory}
            </label>
            <input
              id="subtopic-input"
              type="text"
              value={subtopic}
              onChange={(e) => onChangeSubtopic(e.target.value)}
              placeholder={`${t.screen3.subtopicPlaceholderPrefix} ${subtopicExample}`}
              className="w-full bg-transparent text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <div className="p-4 border-b border-[var(--border-hairline)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="kisi-kisi-textarea"
                className="font-display text-sm font-semibold text-[var(--text-primary)]"
              >
                {t.screen3.kisiLabel}
              </label>

              <div className="flex items-center gap-2">
                <input
                  ref={kisiFileRef}
                  type="file"
                  accept="image/*,.heic,.heif,application/pdf,.txt,.md"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="sr-only"
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    e.target.value = '';
                    void handleFileUpload(selected, 'kisi-kisi');
                  }}
                />
                <button
                  type="button"
                  disabled={extractingField !== null}
                  onClick={() => kisiFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {extractingField === 'kisi-kisi' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {extractingField === 'kisi-kisi'
                      ? t.screen3.readingFile
                      : t.screen3.uploadFile}
                  </span>
                </button>
              </div>
            </div>

            <textarea
              id="kisi-kisi-textarea"
              rows={3}
              value={kisiKisi}
              onChange={(e) => onChangeKisiKisi(e.target.value)}
              placeholder={t.screen3.kisiPlaceholder}
              className="w-full p-3 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] resize-y"
            />
          </div>

          <div className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="materi-textarea"
                className="font-display text-sm font-semibold text-[var(--text-primary)]"
              >
                {t.screen3.materiLabel}
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCleanNotes}
                  disabled={!materi.trim()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-40"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.screen3.cleanText}</span>
                </button>

                <input
                  ref={materiFileRef}
                  type="file"
                  accept="image/*,.heic,.heif,application/pdf,.txt,.md"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="sr-only"
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    e.target.value = '';
                    void handleFileUpload(selected, 'materi');
                  }}
                />
                <button
                  type="button"
                  disabled={extractingField !== null}
                  onClick={() => materiFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {extractingField === 'materi' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {extractingField === 'materi'
                      ? t.screen3.readingFile
                      : t.screen3.uploadFile}
                  </span>
                </button>
              </div>
            </div>

            <textarea
              id="materi-textarea"
              rows={5}
              value={materi}
              onChange={(e) => onChangeMateri(e.target.value)}
              placeholder={t.screen3.materiPlaceholder}
              className="w-full p-3 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] resize-y"
            />
          </div>
        </div>

        {combinedError && (
          <div
            role="alert"
            className="p-3 border border-[var(--accent-fail)] bg-[var(--bg-surface)] text-xs text-[var(--accent-fail)] rounded-[2px]"
          >
            {combinedError}
          </div>
        )}

        <div className="flex items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={onBack}
            disabled={isGenerating}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.common.back}</span>
          </button>

          <div className="flex items-center gap-2">
            {isGenerating && (
              <button
                type="button"
                onClick={onCancelGenerate}
                className="px-4 py-2.5 text-sm font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer"
              >
                {t.common.cancel}
              </button>
            )}
            <button
              type="submit"
              disabled={isGenerating || extractingField !== null}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] transition-colors cursor-pointer disabled:opacity-60"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{t.screen3.buildingSteps}</span>
                </>
              ) : (
                <>
                  <span>{t.screen3.generateSteps}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </main>
  );
};
