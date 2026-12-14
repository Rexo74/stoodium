import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, FileUp, Loader2, Search, Sparkles } from 'lucide-react';
import { cleanRawNotes } from '../utils/studyLogic';
import { extractMediaText, StatusCallback } from '../utils/apiClient';
import { SubjectCategory } from '../types/study';

interface Screen3TopicMateriProps {
  subjectCategory: SubjectCategory;
  subtopic: string;
  kisiKisi: string;
  materi: string;
  isGenerating: boolean;
  errorMessage: string | null;
  onChangeSubtopic: (val: string) => void;
  onChangeKisiKisi: (val: string) => void;
  onChangeMateri: (val: string) => void;
  onBack: () => void;
  onGenerate: () => void;
  onCancelGenerate: () => void;
  onStatusNotice: StatusCallback;
}

export const Screen3TopicMateri: React.FC<Screen3TopicMateriProps> = ({
  subjectCategory,
  subtopic,
  kisiKisi,
  materi,
  isGenerating,
  errorMessage,
  onChangeSubtopic,
  onChangeKisiKisi,
  onChangeMateri,
  onBack,
  onGenerate,
  onCancelGenerate,
  onStatusNotice,
}) => {
  const [extractingField, setExtractingField] = useState<'kisi-kisi' | 'materi' | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const kisiFileRef = useRef<HTMLInputElement>(null);
  const materiFileRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (
    file: File | undefined,
    targetField: 'kisi-kisi' | 'materi'
  ) => {
    if (!file) return;
    setLocalError(null);
    setExtractingField(targetField);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const commaIndex = result.indexOf(',');
          resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
        };
        reader.onerror = () => reject(new Error('Failed to read selected file.'));
        reader.readAsDataURL(file);
      });

      const extracted = await extractMediaText(
        {
          mimeType: file.type || 'image/png',
          base64Data,
          targetField,
        },
        onStatusNotice
      );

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

  const combinedError = errorMessage || localError;

  return (
    <main className="min-h-[calc(100vh-3.5rem)] px-4 sm:px-8 py-8 max-w-4xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="text-center space-y-1.5">
          <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            Step 3 of 3
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] [text-wrap:balance]">
            {subjectCategory}
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Add your topic, exam grid (kisi-kisi), and study notes (materi).
          </p>
        </div>

        <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
          <div className="p-4 border-b border-[var(--border-hairline)] flex items-center gap-3">
            <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
            <label htmlFor="subtopic-input" className="sr-only">
              Specific subtopic
            </label>
            <input
              id="subtopic-input"
              type="text"
              value={subtopic}
              onChange={(e) => onChangeSubtopic(e.target.value)}
              placeholder={`Example: ${subjectCategory === 'IPA' ? 'Biologi: Sel & Virus' : subjectCategory === 'IPS' ? 'Microeconomics: Supply & Demand' : 'Teks Argumentasi & Kalimat Efektif'}`}
              className="w-full bg-transparent text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
          </div>

          <div className="p-4 border-b border-[var(--border-hairline)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="kisi-kisi-textarea"
                className="font-display text-sm font-semibold text-[var(--text-primary)]"
              >
                What Will Be Tested (Kisi-Kisi / Syllabus)
              </label>

              <div className="flex items-center gap-2">
                <input
                  ref={kisiFileRef}
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    handleFileUpload(e.target.files?.[0], 'kisi-kisi');
                    e.target.value = '';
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
                  <span>Upload Image / PDF</span>
                </button>
              </div>
            </div>

            <textarea
              id="kisi-kisi-textarea"
              rows={3}
              value={kisiKisi}
              onChange={(e) => onChangeKisiKisi(e.target.value)}
              placeholder="Optional: Paste exam grid / learning outcomes (e.g., 1. Membedakan sel prokariotik & eukariotik, 2. Menjelaskan siklus litik & lisogenik)..."
              className="w-full p-3 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] resize-y"
            />
          </div>

          <div className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="materi-textarea"
                className="font-display text-sm font-semibold text-[var(--text-primary)]"
              >
                Your Notes (Materi / Slides)
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCleanNotes}
                  disabled={!materi.trim()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer disabled:opacity-40"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clean Text</span>
                </button>

                <input
                  ref={materiFileRef}
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    handleFileUpload(e.target.files?.[0], 'materi');
                    e.target.value = '';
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
                  <span>Upload Image / PDF</span>
                </button>
              </div>
            </div>

            <textarea
              id="materi-textarea"
              rows={5}
              value={materi}
              onChange={(e) => onChangeMateri(e.target.value)}
              placeholder="Paste raw lecture notes or PDF slides here (or leave blank to generate core material directly from your topic & kisi-kisi)..."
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
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2">
            {isGenerating && (
              <button
                type="button"
                onClick={onCancelGenerate}
                className="px-4 py-2.5 text-sm font-medium border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] rounded-[2px] transition-colors cursor-pointer"
              >
                Cancel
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
                  <span>Building Step Grid...</span>
                </>
              ) : (
                <>
                  <span>Generate Study Steps</span>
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
