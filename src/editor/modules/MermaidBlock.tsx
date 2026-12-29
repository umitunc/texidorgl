import React, { useEffect, useId, useState } from 'react';
import { Code2, Eye, GitBranch, ZoomIn, ZoomOut } from 'lucide-react';
import type { TexidorMessages } from './i18n';

export const MERMAID_TEMPLATES: Record<string, string> = {
  'Flowchart TD': `flowchart TD
    A["HTML / Markdown Girisi"] --> B["TexidorGL AST Cekirdegi"]
    B --> C{"Render Motoru"}
    C -->|Birincil| D["WebGL2 Instanced Atlas"]
    C -->|Opsiyonel| E["WebGPU WGSL Backend"]
    D --> F["W3C Tutarli Cikti"]
    E --> F`,
  'Flowchart LR': `flowchart LR
    Select["Paragraf Sec"] --> Prompt["MCP Niyet Yaz"]
    Prompt --> Diff["Inline AI Diff"]
    Diff -->|Kabul| Apply["Belgeye Uygula"]`,
  Sequence: `sequenceDiagram
    participant U as Kullanici
    participant E as TexidorGL
    participant M as Yerel MCP
    U->>E: Paragraf sec + Ctrl+K
    E->>M: edit-selection(prompt)
    M-->>E: Streaming Diff Onerisi
    U->>E: Kabul Et`,
  State: `stateDiagram-v2
    [*] --> Draft
    Draft --> Editing : WebGL2 Focus
    Editing --> Reviewing : MCP Diff
    Reviewing --> Published : W3C HTML Export`,
};

export interface MermaidBlockProps {
  code: string;
  isDark: boolean;
  messages: TexidorMessages;
  readOnly?: boolean;
  onChange: (nextCode: string) => void;
}

let mermaidInitTheme: string | null = null;

export const MermaidBlock: React.FC<MermaidBlockProps> = ({
  code,
  isDark,
  messages,
  readOnly = false,
  onChange,
}) => {
  const reactId = useId().replace(/:/g, '');
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [showCode, setShowCode] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);

  useEffect(() => {
    let cancelled = false;
    const renderDiagram = async () => {
      try {
        const mermaidMod = await import('mermaid');
        const mermaid = mermaidMod.default;
        const theme = isDark ? 'dark' : 'default';
        if (mermaidInitTheme !== theme) {
          mermaid.initialize({
            startOnLoad: false,
            theme,
            securityLevel: 'loose',
            fontFamily: 'Inter, system-ui, sans-serif',
          });
          mermaidInitTheme = theme;
        }
        const renderId = `tx_mmd_${reactId}_${Date.now()}`;
        const result = await mermaid.render(renderId, code || 'flowchart TD\n  A[Start] --> B[End]');
        if (!cancelled) {
          setSvg(result.svg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : messages.mermaidError);
        }
      }
    };
    void renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [code, isDark, reactId, messages.mermaidError]);

  return (
    <div className="tx-mermaid-card" contentEditable={false}>
      <div className="tx-mermaid-header">
        <div className="tx-mermaid-title">
          <GitBranch size={14} />
          <span>Mermaid</span>
        </div>
        <div className="tx-mermaid-actions">
          {!readOnly && (
            <select
              className="tx-mermaid-select"
              value=""
              aria-label="Mermaid template"
              onChange={(e) => {
                const tpl = MERMAID_TEMPLATES[e.target.value];
                if (tpl) onChange(tpl);
              }}
            >
              <option value="" disabled>
                Şablon...
              </option>
              {Object.keys(MERMAID_TEMPLATES).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            className="tx-mini-btn"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
            title="Zoom Out"
          >
            <ZoomOut size={13} />
          </button>
          <button
            type="button"
            className="tx-mini-btn"
            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
            title="Zoom In"
          >
            <ZoomIn size={13} />
          </button>
          {!readOnly && (
            <button
              type="button"
              className="tx-mini-btn"
              onClick={() => setShowCode((v) => !v)}
            >
              {showCode ? <Eye size={13} /> : <Code2 size={13} />}
              <span>{showCode ? messages.mermaidHideCode : messages.mermaidEditCode}</span>
            </button>
          )}
        </div>
      </div>

      <div className={`tx-mermaid-body ${showCode ? 'tx-mermaid-split' : ''}`}>
        {showCode && !readOnly && (
          <textarea
            className="tx-mermaid-textarea"
            value={code}
            onChange={(e) => onChange(e.target.value)}
            spellCheck={false}
            rows={8}
          />
        )}
        <div className="tx-mermaid-preview">
          {error ? (
            <div className="tx-mermaid-error">
              <strong>{messages.mermaidError}:</strong> {error}
            </div>
          ) : (
            <div
              className="tx-mermaid-svg"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
