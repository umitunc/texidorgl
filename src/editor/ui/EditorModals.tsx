import React, { useRef, useState } from 'react';
import { Check, RefreshCw, Sparkles, Upload, X } from 'lucide-react';
import type { AiDiffProposal } from '../core/types';
import type { TexidorMessages } from '../modules/i18n';
import {
  uploadImageAsset,
  type ImageUploadConfig,
  type ImageUploadMode,
} from '../modules/ImageUploadManager';
import { McpConnectModal } from './McpConnectModal';

export interface ImageUploadModalProps {
  messages: TexidorMessages;
  defaultConfig?: Partial<ImageUploadConfig>;
  onInsert: (payload: { src: string; alt: string; caption: string; mode: ImageUploadMode }) => void;
  onClose: () => void;
}

export const ImageUploadModal: React.FC<ImageUploadModalProps> = ({
  messages,
  defaultConfig,
  onInsert,
  onClose,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<ImageUploadMode>(defaultConfig?.mode || 'base64');
  const [endpoint, setEndpoint] = useState<string>(
    defaultConfig?.endpoint || 'https://api.example.com/preprod/uploads'
  );
  const [alt, setAlt] = useState<string>('');
  const [caption, setCaption] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);

  const handleFile = async (file: File) => {
    setError(null);
    setUploading(true);
    setProgress(15);
    try {
      const result = await uploadImageAsset(
        file,
        {
          ...defaultConfig,
          mode,
          endpoint,
        },
        (pct) => setProgress(pct)
      );
      setPreviewUrl(result.url);
      if (!alt) setAlt(file.name.replace(/\.[^.]+$/, ''));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="tx-modal-backdrop" onClick={onClose}>
      <div className="tx-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong style={{ fontSize: 15 }}>{messages.uploadTitle}</strong>
          <button type="button" className="tx-btn" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="tx-mode-tabs" style={{ width: 'fit-content' }}>
          <button
            type="button"
            className={`tx-mode-tab ${mode === 'base64' ? 'tx-active' : ''}`}
            onClick={() => setMode('base64')}
          >
            {messages.uploadBase64}
          </button>
          <button
            type="button"
            className={`tx-mode-tab ${mode === 'backend' ? 'tx-active' : ''}`}
            onClick={() => setMode('backend')}
          >
            {messages.uploadBackend}
          </button>
        </div>

        {mode === 'backend' && (
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
            <span style={{ color: 'var(--tx-muted)' }}>{messages.uploadEndpointLabel}</span>
            <input
              className="tx-input"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              placeholder="https://preprod.yourdomain.com/api/upload"
            />
          </label>
        )}

        <div
          className="tx-dropzone"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) void handleFile(f);
          }}
        >
          <Upload size={22} style={{ marginBottom: 6, color: 'var(--tx-accent)' }} />
          <div style={{ fontSize: 13 }}>{messages.uploadDropHint}</div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
            }}
          />
        </div>

        {uploading && (
          <div style={{ fontSize: 12, color: 'var(--tx-accent)' }}>Uploading... {progress}%</div>
        )}
        {error && <div className="tx-mermaid-error">{error}</div>}

        {previewUrl && (
          <div style={{ textAlign: 'center' }}>
            <img
              src={previewUrl}
              alt={alt}
              style={{ maxHeight: 160, borderRadius: 10, border: '1px solid var(--tx-border)' }}
            />
          </div>
        )}

        <div className="tx-mcp-row">
          <input
            className="tx-input"
            placeholder="Alt text"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
          />
          <input
            className="tx-input"
            placeholder="Caption"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="tx-btn" onClick={onClose}>
            {messages.uploadCancel}
          </button>
          <button
            type="button"
            className="tx-btn tx-primary"
            disabled={!previewUrl}
            onClick={() => {
              if (!previewUrl) return;
              onInsert({ src: previewUrl, alt, caption, mode });
              onClose();
            }}
          >
            {messages.uploadInsert}
          </button>
        </div>
      </div>
    </div>
  );
};

export interface McpPromptPanelProps {
  messages: TexidorMessages;
  selectedText: string;
  mcpConnected: boolean;
  proposal: AiDiffProposal | null;
  streamingText: string;
  loading: boolean;
  onRunPrompt: (prompt: string) => void;
  onAccept: () => void;
  onReject: () => void;
  onClose: () => void;
}

export const McpPromptPanel: React.FC<McpPromptPanelProps> = ({
  messages,
  selectedText,
  mcpConnected,
  proposal,
  streamingText,
  loading,
  onRunPrompt,
  onAccept,
  onReject,
  onClose,
}) => {
  const [prompt, setPrompt] = useState('');
  const [showConnectModal, setShowConnectModal] = useState(false);

  return (
    <div className="tx-mcp-panel">
      <div className="tx-mcp-row">
        <Sparkles size={15} style={{ color: 'var(--tx-accent)' }} />
        <input
          className="tx-input"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={messages.mcpPlaceholder}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && prompt.trim()) {
              onRunPrompt(prompt.trim());
            }
          }}
        />
        <button
          type="button"
          className="tx-btn tx-primary"
          disabled={loading || !prompt.trim()}
          onClick={() => onRunPrompt(prompt.trim())}
        >
          {messages.mcpRun}
        </button>
        <button
          type="button"
          className="tx-badge"
          style={{ cursor: 'pointer' }}
          onClick={() => {
            if (!mcpConnected) setShowConnectModal(true);
          }}
          title={messages.mcpHowToConnect}
        >
          <span
            className="tx-dot"
            style={{ background: mcpConnected ? '#10b981' : '#f59e0b' }}
          />
          {mcpConnected ? messages.mcpConnected : `${messages.mcpStandalone} · ${messages.mcpHowToConnect}`}
        </button>
        <button type="button" className="tx-btn" onClick={onClose}>
          <X size={14} />
        </button>
      </div>

      {showConnectModal && (
        <McpConnectModal
          locale={messages.modeWysiwyg === 'Görsel (W3C)' ? 'tr' : 'en'}
          onClose={() => setShowConnectModal(false)}
        />
      )}

      {selectedText && (
        <div style={{ fontSize: 11.5, color: 'var(--tx-muted)' }}>
          Seçili metin: “{selectedText.slice(0, 120)}
          {selectedText.length > 120 ? '…' : ''}”
        </div>
      )}

      {(loading || proposal) && (
        <div className="tx-diff-card">
          <div className="tx-diff-removed">{proposal?.originalText || selectedText}</div>
          <div className="tx-diff-added">
            {loading ? streamingText || 'MCP yanıtı akıyor...' : proposal?.proposedText}
          </div>
          {proposal && !loading && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="tx-btn" onClick={onReject}>
                <X size={13} />
                {messages.mcpReject}
              </button>
              <button
                type="button"
                className="tx-btn"
                onClick={() => onRunPrompt(proposal.prompt)}
              >
                <RefreshCw size={13} />
                {messages.mcpRegenerate}
              </button>
              <button type="button" className="tx-btn tx-primary" onClick={onAccept}>
                <Check size={13} />
                {messages.mcpAccept}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export interface FindReplaceBarProps {
  messages: TexidorMessages;
  onReplaceAll: (query: string, replacement: string, opts: { caseSensitive: boolean; useRegex: boolean }) => number;
  onClose: () => void;
}

export const FindReplaceBar: React.FC<FindReplaceBarProps> = ({
  messages,
  onReplaceAll,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [lastCount, setLastCount] = useState<number | null>(null);

  return (
    <div className="tx-find-bar">
      <div className="tx-mcp-row">
        <input
          className="tx-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={messages.findPlaceholder}
        />
        <input
          className="tx-input"
          value={replacement}
          onChange={(e) => setReplacement(e.target.value)}
          placeholder={messages.replacePlaceholder}
        />
        <label style={{ fontSize: 12, display: 'inline-flex', gap: 4, alignItems: 'center' }}>
          <input
            type="checkbox"
            checked={caseSensitive}
            onChange={(e) => setCaseSensitive(e.target.checked)}
          />
          Aa
        </label>
        <label style={{ fontSize: 12, display: 'inline-flex', gap: 4, alignItems: 'center' }}>
          <input
            type="checkbox"
            checked={useRegex}
            onChange={(e) => setUseRegex(e.target.checked)}
          />
          .*
        </label>
        <button
          type="button"
          className="tx-btn tx-primary"
          onClick={() => setLastCount(onReplaceAll(query, replacement, { caseSensitive, useRegex }))}
        >
          {messages.replaceAll}
        </button>
        {lastCount !== null && (
          <span className="tx-badge">
            {lastCount} {messages.replacedCount}
          </span>
        )}
        <button type="button" className="tx-btn" onClick={onClose}>
          <X size={14} />
        </button>
      </div>
    </div>
  );
};

export interface HtmlImportModalProps {
  messages: TexidorMessages;
  onImport: (html: string) => void;
  onClose: () => void;
}

export const HtmlImportModal: React.FC<HtmlImportModalProps> = ({
  messages,
  onImport,
  onClose,
}) => {
  const [rawHtml, setRawHtml] = useState(
    `<article>\n  <h1>Mevcut HTML Sayfası</h1>\n  <p>Bu tam bir <strong>W3C HTML5</strong> belgesidir. TexidorGL içinde <em>Google Docs</em> kolaylığında düzenleyebilirsiniz.</p>\n  <table>\n    <tr><th>Özellik</th><th>Durum</th></tr>\n    <tr><td>WebGL2 Motor</td><td>Aktif</td></tr>\n  </table>\n</article>`
  );

  return (
    <div className="tx-modal-backdrop" onClick={onClose}>
      <div className="tx-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong>{messages.importHtmlPage}</strong>
          <button type="button" className="tx-btn" onClick={onClose}>
            <X size={15} />
          </button>
        </div>
        <textarea
          className="tx-code-editor"
          style={{ minHeight: 220, borderRadius: 10, border: '1px solid var(--tx-border)' }}
          value={rawHtml}
          onChange={(e) => setRawHtml(e.target.value)}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button type="button" className="tx-btn" onClick={onClose}>
            {messages.uploadCancel}
          </button>
          <button
            type="button"
            className="tx-btn tx-primary"
            onClick={() => {
              onImport(rawHtml);
              onClose();
            }}
          >
            {messages.importHtmlPage}
          </button>
        </div>
      </div>
    </div>
  );
};
