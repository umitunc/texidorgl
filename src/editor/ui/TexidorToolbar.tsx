import React from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CheckSquare,
  Code,
  Download,
  FileCode2,
  GitBranch,
  Heading1,
  Heading2,
  Image as ImageIcon,
  Italic,
  List,
  ListOrdered,
  Maximize2,
  Minimize2,
  Minus,
  Quote,
  Redo2,
  Search,
  Sparkles,
  Strikethrough,
  Table2,
  Underline,
  Undo2,
  Upload,
} from 'lucide-react';
import type { BlockType, TextAlign, ToolbarActionItem } from '../core/types';
import type { TexidorMessages } from '../modules/i18n';

export type EditorViewMode = 'wysiwyg' | 'markdown' | 'html' | 'split' | 'webgl';

export interface TexidorToolbarProps {
  mode: EditorViewMode;
  messages: TexidorMessages;
  canUndo: boolean;
  canRedo: boolean;
  isFullscreen: boolean;
  pluginActions: ToolbarActionItem[];
  onModeChange: (mode: EditorViewMode) => void;
  onToggleFullscreen: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onFormatInline: (cmd: string) => void;
  onInsertBlock: (type: BlockType, extra?: Record<string, unknown>) => void;
  onAlign: (align: TextAlign) => void;
  onOpenImageModal: () => void;
  onOpenMcpPrompt: () => void;
  onToggleFind: () => void;
  onOpenHtmlImport: () => void;
  onExportHtml: () => void;
  onExportMarkdown: () => void;
}

export const TexidorToolbar: React.FC<TexidorToolbarProps> = ({
  mode,
  messages,
  canUndo,
  canRedo,
  isFullscreen,
  pluginActions,
  onModeChange,
  onToggleFullscreen,
  onUndo,
  onRedo,
  onFormatInline,
  onInsertBlock,
  onAlign,
  onOpenImageModal,
  onOpenMcpPrompt,
  onToggleFind,
  onOpenHtmlImport,
  onExportHtml,
  onExportMarkdown,
}) => {
  return (
    <div className="tx-toolbar" role="toolbar" aria-label="TexidorGL Toolbar">
      <div className="tx-toolbar-group">
        <div className="tx-mode-tabs">
          <button
            type="button"
            className={`tx-mode-tab ${mode === 'wysiwyg' ? 'tx-active' : ''}`}
            onClick={() => onModeChange('wysiwyg')}
          >
            {messages.modeWysiwyg}
          </button>
          <button
            type="button"
            className={`tx-mode-tab ${mode === 'markdown' ? 'tx-active' : ''}`}
            onClick={() => onModeChange('markdown')}
          >
            {messages.modeMarkdown}
          </button>
          <button
            type="button"
            className={`tx-mode-tab ${mode === 'html' ? 'tx-active' : ''}`}
            onClick={() => onModeChange('html')}
          >
            {messages.modeHtml}
          </button>
          <button
            type="button"
            className={`tx-mode-tab ${mode === 'split' ? 'tx-active' : ''}`}
            onClick={() => onModeChange('split')}
          >
            {messages.modeSplit}
          </button>
          <button
            type="button"
            className={`tx-mode-tab ${mode === 'webgl' ? 'tx-active' : ''}`}
            onClick={() => onModeChange('webgl')}
          >
            {messages.modeWebGLPreview}
          </button>
        </div>
      </div>

      <div className="tx-toolbar-group">
        <button type="button" className="tx-btn" disabled={!canUndo} onClick={onUndo} title={messages.undo}>
          <Undo2 size={14} />
        </button>
        <button type="button" className="tx-btn" disabled={!canRedo} onClick={onRedo} title={messages.redo}>
          <Redo2 size={14} />
        </button>
      </div>

      <div className="tx-toolbar-group">
        <button type="button" className="tx-btn" onClick={() => onFormatInline('bold')} title={messages.bold}>
          <Bold size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onFormatInline('italic')} title={messages.italic}>
          <Italic size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onFormatInline('underline')} title={messages.underline}>
          <Underline size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onFormatInline('strikeThrough')} title={messages.strike}>
          <Strikethrough size={14} />
        </button>
      </div>

      <div className="tx-toolbar-group">
        <button type="button" className="tx-btn" onClick={() => onInsertBlock('heading', { level: 1 })} title={messages.heading1}>
          <Heading1 size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onInsertBlock('heading', { level: 2 })} title={messages.heading2}>
          <Heading2 size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onInsertBlock('bulletList')} title={messages.bulletList}>
          <List size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onInsertBlock('orderedList')} title={messages.orderedList}>
          <ListOrdered size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onInsertBlock('taskList')} title={messages.taskList}>
          <CheckSquare size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onInsertBlock('blockquote')} title={messages.blockquote}>
          <Quote size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onInsertBlock('codeBlock')} title={messages.codeBlock}>
          <Code size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onInsertBlock('table')} title={messages.table}>
          <Table2 size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={onOpenImageModal} title={messages.image}>
          <ImageIcon size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onInsertBlock('mermaid')} title={messages.mermaid}>
          <GitBranch size={14} />
          <span>Mermaid</span>
        </button>
        <button type="button" className="tx-btn" onClick={() => onInsertBlock('divider')} title={messages.divider}>
          <Minus size={14} />
        </button>
      </div>

      <div className="tx-toolbar-group">
        <button type="button" className="tx-btn" onClick={() => onAlign('left')} title={messages.alignLeft}>
          <AlignLeft size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onAlign('center')} title={messages.alignCenter}>
          <AlignCenter size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={() => onAlign('right')} title={messages.alignRight}>
          <AlignRight size={14} />
        </button>
      </div>

      <div className="tx-toolbar-group">
        <button type="button" className="tx-btn tx-primary" onClick={onOpenMcpPrompt} title={messages.mcpPrompt}>
          <Sparkles size={13} />
          <span>MCP Prompt</span>
        </button>
        <button type="button" className="tx-btn" onClick={onToggleFind} title={messages.findReplace}>
          <Search size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={onOpenHtmlImport} title={messages.importHtmlPage}>
          <Upload size={14} />
          <span>HTML</span>
        </button>
        <button type="button" className="tx-btn" onClick={onExportHtml} title={messages.exportHtml}>
          <FileCode2 size={14} />
        </button>
        <button type="button" className="tx-btn" onClick={onExportMarkdown} title={messages.exportMarkdown}>
          <Download size={14} />
        </button>
        <button
          type="button"
          className={`tx-btn ${isFullscreen ? 'tx-active' : ''}`}
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Tam Ekrandan Çık (Esc)' : 'Tam Ekran'}
          aria-label="Fullscreen"
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>

      {pluginActions.length > 0 && (
        <div className="tx-toolbar-group">
          {pluginActions.map((act) => (
            <button
              key={act.id}
              type="button"
              className="tx-btn"
              title={act.title || act.label}
              onClick={act.onClick}
            >
              {act.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
