import React from 'react';
import katex from 'katex';

interface RichTextProps {
  text: string;
  className?: string;
}

/**
 * Safely renders inline **bold**, `code`, $inline math$, and $$display math$$
 * using KaTeX without injecting arbitrary prose HTML.
 */
export const RichText: React.FC<RichTextProps> = ({ text, className = '' }) => {
  const lines = (text || '').split('\n');

  const renderMath = (latex: string, displayMode: boolean, key: number) => {
    try {
      const html = katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
      return (
        <span
          key={key}
          className={displayMode ? 'block my-2 overflow-x-auto' : 'inline-block align-middle'}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    } catch {
      return (
        <code
          key={key}
          className="font-mono text-[0.9em] px-1 py-0.5 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-[2px]"
        >
          {latex}
        </code>
      );
    }
  };

  const renderInline = (line: string, lineKey: number) => {
    const parts = line.split(/(\$\$[^$]+\$\$|\*\*[^*]+\*\*|`[^`]+`|\$(?!\s|\d[\d.,]*(?:\s|$))[^$\n]+?(?<!\s)\$)/g);
    return (
      <React.Fragment key={lineKey}>
        {parts.map((part, idx) => {
          if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
            return renderMath(part.slice(2, -2).trim(), true, idx);
          }
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={idx} className="font-semibold text-[var(--text-primary)]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
            return (
              <code
                key={idx}
                className="font-mono text-[0.9em] px-1 py-0.5 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-[2px] text-[var(--text-primary)]"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
            return renderMath(part.slice(1, -1).trim(), false, idx);
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
      </React.Fragment>
    );
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {lines.map((line, idx) =>
        line.trim() === '' ? (
          <div key={idx} className="h-1" />
        ) : (
          <p key={idx} className="leading-[1.6] text-[var(--text-primary)]">
            {renderInline(line, idx)}
          </p>
        )
      )}
    </div>
  );
};
