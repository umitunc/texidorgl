import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createBlockId,
  DocumentModel,
  parseHTMLToDocument,
  parseMarkdownToDocument,
  PluginManager,
  serializeDocumentToHTML,
  serializeDocumentToMarkdown,
  type AiDiffProposal,
  type BlockType,
  type TexidorBlock,
  type TexidorDocument,
  type TexidorPlugin,
  type TextAlign,
} from '../core';
import {
  CollaborationManager,
  type CollabPeer,
} from '../modules/CollaborationManager';
import { getMessages, type TexidorLocale } from '../modules/i18n';
import type { ImageUploadConfig } from '../modules/ImageUploadManager';
import {
  checkLocalMcpHealth,
  requestMcpSelectionEdit,
  type McpBridgeConfig,
} from '../modules/McpAiBridge';
import { MERMAID_TEMPLATES } from '../modules/MermaidBlock';
import type { RenderMetrics } from '../renderer';
import { BlockItem } from './BlockItem';
import {
  FindReplaceBar,
  HtmlImportModal,
  ImageUploadModal,
  McpPromptPanel,
} from './EditorModals';
import { TexidorToolbar, type EditorViewMode } from './TexidorToolbar';
import { SyntaxCodeEditor } from './SyntaxCodeEditor';
import { WebGLCanvasSurface } from './WebGLCanvasSurface';
import './texidor.css';

export interface TexidorEditorProps {
  initialHtml?: string;
  initialMarkdown?: string;
  initialDocument?: Partial<TexidorDocument>;
  locale?: TexidorLocale;
  theme?: 'dark' | 'light';
  defaultMode?: EditorViewMode;
  preferredBackend?: 'webgl2' | 'webgpu';
  height?: number | string;
  readOnly?: boolean;
  imageUpload?: Partial<ImageUploadConfig>;
  mcp?: McpBridgeConfig;
  collabRoom?: string;
  collabUserName?: string;
  collabWsUrl?: string;
  plugins?: TexidorPlugin[];
  onChange?: (payload: { html: string; markdown: string; document: TexidorDocument }) => void;
}

export const TexidorEditor: React.FC<TexidorEditorProps> = ({
  initialHtml,
  initialMarkdown,
  initialDocument,
  locale = 'tr',
  theme = 'dark',
  defaultMode = 'wysiwyg',
  preferredBackend = 'webgl2',
  height = 560,
  readOnly = false,
  imageUpload,
  mcp,
  collabRoom,
  collabUserName,
  collabWsUrl,
  plugins = [],
  onChange,
}) => {
  const messages = useMemo(() => getMessages(locale), [locale]);
  const isDark = theme === 'dark';

  const modelRef = useRef<DocumentModel | null>(null);
  if (!modelRef.current) {
    if (initialHtml) {
      modelRef.current = new DocumentModel(parseHTMLToDocument(initialHtml));
    } else if (initialMarkdown) {
      modelRef.current = new DocumentModel(parseMarkdownToDocument(initialMarkdown));
    } else {
      modelRef.current = new DocumentModel(initialDocument);
    }
  }

  const pluginManagerRef = useRef<PluginManager>(new PluginManager());
  const collabRef = useRef<CollaborationManager | null>(null);

  const [doc, setDoc] = useState<TexidorDocument>(() => modelRef.current!.getDocument());
  const [mode, setMode] = useState<EditorViewMode>(defaultMode);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [backendChoice, setBackendChoice] = useState<'webgl2' | 'webgpu'>(preferredBackend);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(
    () => modelRef.current!.getDocument().blocks[0]?.id || null
  );
  const [slashBlockId, setSlashBlockId] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showHtmlImport, setShowHtmlImport] = useState(false);
  const [showFindBar, setShowFindBar] = useState(false);
  const [showMcpBar, setShowMcpBar] = useState(false);
  const [mcpConnected, setMcpConnected] = useState(false);
  const [mcpLoading, setMcpLoading] = useState(false);
  const [mcpStreamText, setMcpStreamText] = useState('');
  const [mcpProposal, setMcpProposal] = useState<AiDiffProposal | null>(null);
  const [peers, setPeers] = useState<CollabPeer[]>([]);
  const [gpuMetrics, setGpuMetrics] = useState<RenderMetrics | null>(null);

  const [rawMarkdown, setRawMarkdown] = useState(() => serializeDocumentToMarkdown(doc));
  const [rawHtml, setRawHtml] = useState(() =>
    serializeDocumentToHTML(doc, { includeScopedStyles: false })
  );

  // Subscribe to document model changes
  useEffect(() => {
    const model = modelRef.current!;
    const unsub = model.subscribe((nextDoc) => {
      setDoc(nextDoc);
      const html = serializeDocumentToHTML(nextDoc, { includeScopedStyles: false });
      const md = serializeDocumentToMarkdown(nextDoc);
      setRawHtml(html);
      setRawMarkdown(md);
      collabRef.current?.pushDocument(nextDoc);
      pluginManagerRef.current.notifyChange(nextDoc);
      onChange?.({ html, markdown: md, document: nextDoc });
    });
    return unsub;
  }, [onChange]);

  // Attach plugins
  useEffect(() => {
    const pm = pluginManagerRef.current;
    const model = modelRef.current!;
    pm.attach({
      getDocument: () => model.getDocument(),
      updateBlock: (id, patch) => model.updateBlock(id, patch),
      insertBlockAfter: (afterId, blk) => model.insertBlockAfter(afterId, blk),
      deleteBlock: (id) => model.deleteBlock(id),
      executeCommand: () => {},
    });
    for (const plugin of plugins) pm.register(plugin);
    return () => pm.dispose();
  }, [plugins]);

  // Setup Yjs CRDT collaboration if collabRoom is provided
  useEffect(() => {
    if (!collabRoom) return;
    const mgr = new CollaborationManager({
      roomId: collabRoom,
      userName: collabUserName,
      wsUrl: collabWsUrl,
    });
    collabRef.current = mgr;
    const unsubSync = mgr.onRemoteSync((remoteDoc) => {
      modelRef.current?.replaceDocument(remoteDoc, false);
    });
    const unsubPeers = mgr.onPeersChange((list) => setPeers(list));
    return () => {
      unsubSync();
      unsubPeers();
      mgr.dispose();
      collabRef.current = null;
    };
  }, [collabRoom, collabUserName, collabWsUrl]);

  // Check local MCP bridge health when MCP bar opens
  useEffect(() => {
    if (!showMcpBar) return;
    void checkLocalMcpHealth(mcp?.endpoint).then((st) => setMcpConnected(st.connected));
  }, [showMcpBar, mcp?.endpoint]);

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  useEffect(() => {
    setBackendChoice(preferredBackend);
  }, [preferredBackend]);

  // Global editor shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowMcpBar((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setShowFindBar((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const handleInsertBlock = useCallback(
    (type: BlockType, extra: Record<string, unknown> = {}) => {
      const model = modelRef.current!;
      const partial: Partial<TexidorBlock> = { type, ...extra };
      if (type === 'mermaid') {
        partial.mermaidCode = MERMAID_TEMPLATES['Flowchart TD'];
        partial.text = partial.mermaidCode;
      } else if (type === 'table') {
        partial.rows = [
          [
            { id: createBlockId('c'), html: 'Başlık 1', header: true },
            { id: createBlockId('c'), html: 'Başlık 2', header: true },
            { id: createBlockId('c'), html: 'Durum', header: true },
          ],
          [
            { id: createBlockId('c'), html: 'WebGL2 Engine' },
            { id: createBlockId('c'), html: 'Instanced Atlas' },
            { id: createBlockId('c'), html: 'Aktif' },
          ],
        ];
      } else if (type === 'codeBlock') {
        partial.language = 'typescript';
        partial.text = `const editor = new TexidorGL({ backend: 'webgl2' });`;
      }
      const inserted = model.insertBlockAfter(activeBlockId, partial);
      setActiveBlockId(inserted.id);
      setSlashBlockId(null);
    },
    [activeBlockId]
  );

  const handleFormatInline = (cmd: string) => {
    try {
      document.execCommand(cmd, false);
    } catch {
      // Ignore if selection is outside contenteditable
    }
  };

  const handleAlign = (align: TextAlign) => {
    if (!activeBlockId) return;
    modelRef.current?.updateBlock(activeBlockId, { align });
  };

  const activeBlock = useMemo(
    () => doc.blocks.find((b) => b.id === activeBlockId) || doc.blocks[0] || null,
    [doc.blocks, activeBlockId]
  );

  const handleRunMcpPrompt = async (prompt: string) => {
    if (!activeBlock) return;
    const browserSelection =
      typeof window !== 'undefined' ? window.getSelection()?.toString().trim() || '' : '';
    const targetText = browserSelection || activeBlock.text;
    setMcpLoading(true);
    setMcpStreamText('');
    try {
      const proposal = await requestMcpSelectionEdit(
        { blockId: activeBlock.id, selectedText: targetText, prompt },
        mcp,
        (chunk) => setMcpStreamText(chunk)
      );
      setMcpProposal(proposal);
    } finally {
      setMcpLoading(false);
    }
  };

  const handleAcceptMcpProposal = () => {
    if (!mcpProposal) return;
    modelRef.current?.updateBlock(mcpProposal.blockId, {
      html: mcpProposal.proposedHtml,
      text: mcpProposal.proposedText,
    });
    setMcpProposal(null);
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = modelRef.current!.getStats();

  return (
    <div
      className={`tx-shell ${isDark ? '' : 'tx-light'} ${isFullscreen ? 'tx-fullscreen' : ''}`}
      style={{ height: isFullscreen ? '100vh' : typeof height === 'number' ? `${height}px` : height }}
    >
      {doc.customCss && <style>{doc.customCss}</style>}

      <TexidorToolbar
        mode={mode}
        messages={messages}
        canUndo={modelRef.current!.canUndo()}
        canRedo={modelRef.current!.canRedo()}
        isFullscreen={isFullscreen}
        pluginActions={pluginManagerRef.current.getToolbarItems()}
        onModeChange={setMode}
        onToggleFullscreen={() => setIsFullscreen((v) => !v)}
        onUndo={() => modelRef.current?.undo()}
        onRedo={() => modelRef.current?.redo()}
        onFormatInline={handleFormatInline}
        onInsertBlock={handleInsertBlock}
        onAlign={handleAlign}
        onOpenImageModal={() => setShowImageModal(true)}
        onOpenMcpPrompt={() => setShowMcpBar((v) => !v)}
        onToggleFind={() => setShowFindBar((v) => !v)}
        onOpenHtmlImport={() => setShowHtmlImport(true)}
        onExportHtml={() =>
          downloadFile(
            'texidorgl-document.html',
            serializeDocumentToHTML(doc, { fullDocument: true, includeScopedStyles: true, lang: String(locale) }),
            'text/html;charset=utf-8'
          )
        }
        onExportMarkdown={() =>
          downloadFile(
            'texidorgl-document.md',
            serializeDocumentToMarkdown(doc),
            'text/markdown;charset=utf-8'
          )
        }
      />

      {showMcpBar && (
        <McpPromptPanel
          messages={messages}
          selectedText={activeBlock?.text || ''}
          mcpConnected={mcpConnected}
          proposal={mcpProposal}
          streamingText={mcpStreamText}
          loading={mcpLoading}
          onRunPrompt={(p) => void handleRunMcpPrompt(p)}
          onAccept={handleAcceptMcpProposal}
          onReject={() => setMcpProposal(null)}
          onClose={() => setShowMcpBar(false)}
        />
      )}

      {showFindBar && (
        <FindReplaceBar
          messages={messages}
          onReplaceAll={(q, r, opts) => modelRef.current!.findAndReplace(q, r, opts)}
          onClose={() => setShowFindBar(false)}
        />
      )}

      <div className="tx-workspace">
        {(mode === 'wysiwyg' || mode === 'split') && (
          <div className="tx-editor-pane texidor-content">
            {doc.blocks.map((block, idx) => {
              const peerOnBlock = peers.find(
                (p) => p.id !== collabRef.current?.selfPeer.id && p.activeBlockId === block.id
              );
              return (
                <BlockItem
                  key={block.id}
                  block={block}
                  index={idx}
                  isActive={block.id === activeBlockId}
                  isDark={isDark}
                  readOnly={readOnly}
                  messages={messages}
                  remotePeer={peerOnBlock}
                  onFocus={(id) => {
                    setActiveBlockId(id);
                    collabRef.current?.setActiveBlock(id);
                  }}
                  onUpdate={(id, patch) => modelRef.current?.updateBlock(id, patch)}
                  onInsertAfter={(id, partial) => {
                    const created = modelRef.current?.insertBlockAfter(id, partial || { type: 'paragraph' });
                    if (created) setActiveBlockId(created.id);
                  }}
                  onDelete={(id) => modelRef.current?.deleteBlock(id)}
                  onMove={(id, dir) => modelRef.current?.moveBlock(id, dir)}
                  onOpenSlash={(id) => setSlashBlockId(id)}
                />
              );
            })}

            {slashBlockId && (
              <div className="tx-slash-menu">
                {[
                  { type: 'heading' as BlockType, label: messages.heading1, extra: { level: 1 } },
                  { type: 'heading' as BlockType, label: messages.heading2, extra: { level: 2 } },
                  { type: 'bulletList' as BlockType, label: messages.bulletList, extra: {} },
                  { type: 'taskList' as BlockType, label: messages.taskList, extra: {} },
                  { type: 'blockquote' as BlockType, label: messages.blockquote, extra: {} },
                  { type: 'codeBlock' as BlockType, label: messages.codeBlock, extra: {} },
                  { type: 'table' as BlockType, label: messages.table, extra: {} },
                  { type: 'mermaid' as BlockType, label: messages.mermaid, extra: {} },
                  { type: 'divider' as BlockType, label: messages.divider, extra: {} },
                ].map((item, i) => (
                  <button
                    key={i}
                    type="button"
                    className="tx-slash-item"
                    onClick={() => handleInsertBlock(item.type, item.extra)}
                  >
                    <strong style={{ fontSize: 12.5 }}>{item.label}</strong>
                  </button>
                ))}
                <button
                  type="button"
                  className="tx-slash-item"
                  onClick={() => {
                    setSlashBlockId(null);
                    setShowImageModal(true);
                  }}
                >
                  <strong style={{ fontSize: 12.5 }}>{messages.image}</strong>
                </button>
              </div>
            )}
          </div>
        )}

        {(mode === 'markdown' || mode === 'split') && (
          <div className={mode === 'split' ? 'tx-split-pane' : 'tx-editor-pane'} style={{ padding: 0 }}>
            <SyntaxCodeEditor
              value={rawMarkdown}
              language="markdown"
              readOnly={readOnly}
              onChange={(nextMd) => {
                setRawMarkdown(nextMd);
                modelRef.current?.replaceDocument(parseMarkdownToDocument(nextMd, doc.title));
              }}
            />
          </div>
        )}

        {mode === 'html' && (
          <div className="tx-editor-pane" style={{ padding: 0 }}>
            <SyntaxCodeEditor
              value={rawHtml}
              language="html"
              readOnly={readOnly}
              onChange={(nextHtml) => {
                setRawHtml(nextHtml);
                modelRef.current?.replaceDocument(parseHTMLToDocument(nextHtml, doc.title));
              }}
            />
          </div>
        )}

        {mode === 'webgl' && (
          <WebGLCanvasSurface
            blocks={doc.blocks}
            activeBlockId={activeBlockId}
            preferredBackend={backendChoice}
            isDark={isDark}
            onSelectBlock={(id) => setActiveBlockId(id)}
            onMetrics={setGpuMetrics}
          />
        )}
      </div>

      <div className="tx-statusbar">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <button
            type="button"
            className="tx-badge"
            style={{ cursor: 'pointer' }}
            onClick={() => setBackendChoice((b) => (b === 'webgl2' ? 'webgpu' : 'webgl2'))}
            title="WebGL2 / WebGPU"
          >
            <span className="tx-dot" />
            {messages.backendLabel}: {(gpuMetrics?.backend || backendChoice).toUpperCase()}
          </button>
          <span>
            {stats.words} {messages.words} · {stats.characters} {messages.chars} · {stats.blocks}{' '}
            {messages.blocks} · ~{stats.readingTimeMin} {messages.minRead}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {collabRoom && (
            <span className="tx-badge">
              <span className="tx-dot" style={{ background: '#6366f1' }} />
              {Math.max(1, peers.length)} {messages.collabOnline}
            </span>
          )}
          <span className="tx-badge">W3C HTML5 + CSS Layers</span>
        </div>
      </div>

      {showImageModal && (
        <ImageUploadModal
          messages={messages}
          defaultConfig={imageUpload}
          onInsert={({ src, alt, caption }) => {
            handleInsertBlock('image', { src, alt, caption, align: 'center' });
          }}
          onClose={() => setShowImageModal(false)}
        />
      )}

      {showHtmlImport && (
        <HtmlImportModal
          messages={messages}
          onImport={(html) => {
            modelRef.current?.replaceDocument(parseHTMLToDocument(html));
          }}
          onClose={() => setShowHtmlImport(false)}
        />
      )}
    </div>
  );
};
