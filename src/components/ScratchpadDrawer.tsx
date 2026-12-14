import React, { useState } from 'react';
import { Calculator as CalcIcon, X } from 'lucide-react';
import { evaluateMathExpression } from '../utils/studyLogic';
import { AppLanguage } from '../types/study';
import { getTranslations } from '../i18n/translations';

interface ScratchpadDrawerProps {
  language: AppLanguage;
  isOpen: boolean;
  onClose: () => void;
  scratchpad: string;
  onChangeScratchpad: (val: string) => void;
}

export const ScratchpadDrawer: React.FC<ScratchpadDrawerProps> = ({
  language,
  isOpen,
  onClose,
  scratchpad,
  onChangeScratchpad,
}) => {
  const t = getTranslations(language);
  const [expr, setExpr] = useState('');
  const [history, setHistory] = useState<Array<{ expr: string; result: string }>>([]);
  const [calcError, setCalcError] = useState<string | null>(null);

  if (!isOpen) return null;

  const liveEval = evaluateMathExpression(expr);

  const handleEvaluate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expr.trim()) return;
    const res = evaluateMathExpression(expr);
    if (res.error) {
      setCalcError(res.error);
    } else if (res.result !== null) {
      setCalcError(null);
      setHistory((prev) => [{ expr: expr.trim(), result: res.result! }, ...prev].slice(0, 6));
      setExpr(res.result);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label={t.drawers.scratchpadTitle}
    >
      <div className="w-full max-w-md h-full bg-[var(--bg-surface)] border-l border-[var(--border-hairline)] flex flex-col">
        <div className="h-12 px-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalcIcon className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {t.drawers.scratchpadTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] rounded-[2px] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-[var(--border-hairline)] space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="calc-expression" className="font-mono text-xs text-[var(--text-muted)]">
              {t.drawers.calcLabel}
            </label>
          </div>

          <form onSubmit={handleEvaluate} className="flex gap-2">
            <input
              id="calc-expression"
              type="text"
              value={expr}
              onChange={(e) => {
                setExpr(e.target.value);
                setCalcError(null);
              }}
              placeholder={t.drawers.calcPlaceholder}
              className="flex-1 px-3 py-2 font-mono text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] tabular-nums"
            />
            <button
              type="submit"
              className="px-3.5 py-2 text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[2px] cursor-pointer"
            >
              =
            </button>
          </form>

          {calcError ? (
            <div className="font-mono text-xs text-[var(--accent-fail)]">{calcError}</div>
          ) : liveEval.result !== null && expr.trim() ? (
            <div className="font-mono text-xs text-[var(--accent-pass)] tabular-nums">
              {t.drawers.previewPrefix} {liveEval.result}
            </div>
          ) : null}

          {history.length > 0 && (
            <div className="space-y-1 pt-1">
              {history.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setExpr(item.result)}
                  className="w-full text-left px-2 py-1 font-mono text-xs bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] flex justify-between gap-2 hover:border-[var(--accent-primary)] tabular-nums cursor-pointer"
                >
                  <span className="text-[var(--text-muted)] truncate">{item.expr}</span>
                  <span className="text-[var(--text-primary)] font-semibold shrink-0">
                    = {item.result}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 p-4 flex flex-col gap-2">
          <label htmlFor="scratchpad-notes" className="font-mono text-xs text-[var(--text-muted)]">
            {t.drawers.scratchpadNotesLabel}
          </label>
          <textarea
            id="scratchpad-notes"
            value={scratchpad}
            onChange={(e) => onChangeScratchpad(e.target.value)}
            placeholder={t.drawers.scratchpadPlaceholder}
            className="flex-1 w-full p-3 text-sm bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] resize-none font-mono"
          />
        </div>
      </div>
    </div>
  );
};
