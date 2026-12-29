import React, { useMemo, useRef } from 'react';
import { highlightSyntax, type HighlightLang } from './SyntaxHighlighter';

export interface SyntaxCodeEditorProps {
  value: string;
  language: HighlightLang;
  readOnly?: boolean;
  minHeight?: number;
  onChange?: (next: string) => void;
}

export const SyntaxCodeEditor: React.FC<SyntaxCodeEditorProps> = ({
  value,
  language,
  readOnly = false,
  minHeight = 360,
  onChange,
}) => {
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const highlighted = useMemo(() => highlightSyntax(value + '\n', language), [value, language]);
  const lineCount = useMemo(() => Math.max(1, value.split('\n').length), [value]);

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if (preRef.current) {
      preRef.current.scrollTop = el.scrollTop;
      preRef.current.scrollLeft = el.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = el.scrollTop;
    }
  };

  return (
    <div className="tx-syntax-editor" style={{ minHeight }}>
      <div ref={gutterRef} className="tx-syntax-gutter" aria-hidden="true">
        {Array.from({ length: lineCount }, (_, idx) => (
          <div key={idx} className="tx-syntax-ln">
            {idx + 1}
          </div>
        ))}
      </div>
      <div className="tx-syntax-stage">
        <pre
          ref={preRef}
          className="tx-syntax-pre"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: highlighted }}
        />
        <textarea
          className="tx-syntax-textarea"
          value={value}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          onScroll={handleScroll}
          onChange={(e) => onChange?.(e.target.value)}
        />
      </div>
    </div>
  );
};
