import React, { useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, Sparkles, Terminal, X } from 'lucide-react';
import { getMessages, type TexidorLocale } from '../modules/i18n';
import { checkLocalMcpHealth } from '../modules/McpAiBridge';
import { highlightSyntax } from './SyntaxHighlighter';

export interface McpConnectModalProps {
  locale: TexidorLocale;
  endpoint?: string;
  onConnected?: () => void;
  onContinueStandalone?: () => void;
  onClose: () => void;
}

type ClientTab = 'antigravity' | 'claude' | 'cursor' | 'vscode';

export const McpConnectModal: React.FC<McpConnectModalProps> = ({
  locale,
  endpoint = 'http://127.0.0.1:4317',
  onConnected,
  onContinueStandalone,
  onClose,
}) => {
  const messages = useMemo(() => getMessages(locale), [locale]);
  const [client, setClient] = useState<ClientTab>('antigravity');
  const [checking, setChecking] = useState(false);
  const [connected, setConnected] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const configPath =
    client === 'antigravity'
      ? '~/.gemini/antigravity/mcp_config.json'
      : client === 'claude'
        ? 'claude_desktop_config.json'
        : client === 'cursor'
          ? '.cursor/mcp.json'
          : '.vscode/mcp.json';

  const jsonSnippet =
    client === 'vscode'
      ? `{
  "servers": {
    "texidorgl": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "-p", "texidorgl", "texidorgl-mcp"]
    }
  }
}`
      : `{
  "mcpServers": {
    "texidorgl": {
      "command": "npx",
      "args": ["-y", "-p", "texidorgl", "texidorgl-mcp"]
    }
  }
}`;

  const highlightedJson = useMemo(() => highlightSyntax(jsonSnippet, 'json'), [jsonSnippet]);
  const highlightedCmd = useMemo(() => highlightSyntax('npx -y -p texidorgl texidorgl-mcp', 'bash'), []);

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleRetry = async () => {
    setChecking(true);
    const status = await checkLocalMcpHealth(endpoint);
    setChecking(false);
    setConnected(status.connected);
    if (status.connected) {
      onConnected?.();
    }
  };

  return (
    <div
      className="tx-modal-backdrop"
      data-tx-inspector-ui="true"
      onClick={onClose}
    >
      <div
        className="tx-modal"
        style={{ width: 'min(580px, 100%)', gap: 12 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={17} style={{ color: 'var(--tx-accent, #6366f1)' }} />
            <strong style={{ fontSize: 15.5 }}>{messages.mcpModalTitle}</strong>
          </div>
          <button type="button" className="tx-btn" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--tx-muted, #94a3b8)' }}>
          {messages.mcpModalSubtitle}
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            borderRadius: 10,
            fontSize: 12.5,
            fontWeight: 600,
            background: connected ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.14)',
            color: connected ? '#34d399' : '#fbbf24',
            border: `1px solid ${connected ? 'rgba(16, 185, 129, 0.35)' : 'rgba(245, 158, 11, 0.35)'}`,
          }}
        >
          <span className="tx-dot" style={{ background: connected ? '#10b981' : '#f59e0b' }} />
          <span>{connected ? messages.mcpModalConnectedMsg : messages.mcpModalNotConnected}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5, color: 'var(--tx-muted, #94a3b8)' }}>
          <div>{messages.mcpModalStep1}</div>
          <div>{messages.mcpModalStep2}</div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div className="mcp-tool-tabs" role="tablist">
            {(
              [
                { id: 'antigravity', label: 'Antigravity' },
                { id: 'claude', label: 'Claude Desktop' },
                { id: 'cursor', label: 'Cursor' },
                { id: 'vscode', label: 'VS Code' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`mcp-tool-tab ${client === tab.id ? 'is-active' : ''}`}
                onClick={() => setClient(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <code style={{ fontSize: 11, color: 'var(--tx-muted, #94a3b8)' }}>{configPath}</code>
        </div>

        <div className="docs-code-box" style={{ padding: '12px 14px' }}>
          <button
            type="button"
            className="tx-mini-btn"
            style={{ position: 'absolute', top: 8, right: 8 }}
            onClick={() => copyText('json', jsonSnippet)}
          >
            {copiedKey === 'json' ? <Check size={12} /> : <Copy size={12} />}
            <span>{copiedKey === 'json' ? 'OK' : 'Copy'}</span>
          </button>
          <pre style={{ margin: 0 }}>
            <code dangerouslySetInnerHTML={{ __html: highlightedJson }} />
          </pre>
        </div>

        <div style={{ fontSize: 12.5, color: 'var(--tx-muted, #94a3b8)' }}>
          {messages.mcpModalStep3}
        </div>

        <div className="docs-code-box" style={{ padding: '9px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Terminal size={13} />
            <code dangerouslySetInnerHTML={{ __html: highlightedCmd }} />
          </div>
          <button
            type="button"
            className="tx-mini-btn"
            onClick={() => copyText('cmd', 'npx -y -p texidorgl texidorgl-mcp')}
          >
            {copiedKey === 'cmd' ? <Check size={12} /> : <Copy size={12} />}
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
          {onContinueStandalone && (
            <button
              type="button"
              className="tx-btn"
              onClick={() => {
                onContinueStandalone();
                onClose();
              }}
            >
              {messages.mcpModalContinueDemo}
            </button>
          )}
          <button
            type="button"
            className="tx-btn tx-primary"
            disabled={checking}
            onClick={() => void handleRetry()}
          >
            <RefreshCw size={13} />
            {messages.mcpModalRetry}
          </button>
        </div>
      </div>
    </div>
  );
};
