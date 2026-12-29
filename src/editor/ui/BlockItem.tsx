import React, { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import type { TexidorBlock } from '../core/types';
import type { CollabPeer } from '../modules/CollaborationManager';
import type { TexidorMessages } from '../modules/i18n';
import { MermaidBlock } from '../modules/MermaidBlock';
import { SyntaxCodeEditor } from './SyntaxCodeEditor';
import type { HighlightLang } from './SyntaxHighlighter';

export interface BlockItemProps {
  block: TexidorBlock;
  index: number;
  isActive: boolean;
  isDark: boolean;
  readOnly?: boolean;
  messages: TexidorMessages;
  remotePeer?: CollabPeer;
  onFocus: (blockId: string) => void;
  onUpdate: (blockId: string, patch: Partial<TexidorBlock>) => void;
  onInsertAfter: (blockId: string, partial?: Partial<TexidorBlock>) => void;
  onDelete: (blockId: string) => void;
  onMove: (blockId: string, dir: 'up' | 'down') => void;
  onOpenSlash: (blockId: string) => void;
}

export const BlockItem: React.FC<BlockItemProps> = ({
  block,
  index,
  isActive,
  isDark,
  readOnly = false,
  messages,
  remotePeer,
  onFocus,
  onUpdate,
  onInsertAfter,
  onDelete,
  onMove,
  onOpenSlash,
}) => {
  const editableRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = editableRef.current;
    if (!el) return;
    if (document.activeElement !== el && el.innerHTML !== block.html) {
      el.innerHTML = block.html;
    }
  }, [block.html]);

  const handleInput = (e: React.FormEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const text = el.textContent || '';

    // Live Markdown shortcuts
    if (block.type === 'paragraph') {
      if (text === '/') {
        onOpenSlash(block.id);
      } else if (text.startsWith('# ')) {
        onUpdate(block.id, { type: 'heading', level: 1, html: text.slice(2), text: text.slice(2) });
        return;
      } else if (text.startsWith('## ')) {
        onUpdate(block.id, { type: 'heading', level: 2, html: text.slice(3), text: text.slice(3) });
        return;
      } else if (text.startsWith('### ')) {
        onUpdate(block.id, { type: 'heading', level: 3, html: text.slice(4), text: text.slice(4) });
        return;
      } else if (text.startsWith('- ')) {
        onUpdate(block.id, { type: 'bulletList', html: text.slice(2), text: text.slice(2) });
        return;
      } else if (text.startsWith('> ')) {
        onUpdate(block.id, { type: 'blockquote', html: text.slice(2), text: text.slice(2) });
        return;
      }
    }

    onUpdate(block.id, { html: el.innerHTML, text });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const nextType =
        block.type === 'bulletList' || block.type === 'orderedList' || block.type === 'taskList'
          ? block.type
          : 'paragraph';
      onInsertAfter(block.id, { type: nextType, html: '', text: '' });
    }
  };

  const alignStyle: React.CSSProperties = block.align ? { textAlign: block.align } : {};

  const renderEditableTag = () => {
    const commonProps = {
      ref: editableRef as React.RefObject<never>,
      className: `tx-editable ${block.className || ''}`,
      contentEditable: !readOnly,
      suppressContentEditableWarning: true,
      'data-placeholder': messages.placeholder,
      style: alignStyle,
      onFocus: () => onFocus(block.id),
      onInput: handleInput,
      onKeyDown: handleKeyDown,
      dangerouslySetInnerHTML: { __html: block.html },
    };

    if (block.type === 'heading') {
      const Tag = `h${block.level || 2}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      return <Tag {...commonProps} />;
    }
    if (block.type === 'blockquote') {
      return <blockquote {...commonProps} />;
    }
    if (block.type === 'bulletList') {
      return (
        <div className="tx-list-wrap">
          <span className="tx-list-marker">•</span>
          <div {...commonProps} />
        </div>
      );
    }
    if (block.type === 'orderedList') {
      return (
        <div className="tx-list-wrap">
          <span className="tx-list-marker">{index + 1}.</span>
          <div {...commonProps} />
        </div>
      );
    }
    if (block.type === 'taskList') {
      return (
        <div className="tx-list-wrap">
          <input
            type="checkbox"
            checked={Boolean(block.checked)}
            disabled={readOnly}
            onChange={(e) => onUpdate(block.id, { checked: e.target.checked })}
            style={{ marginTop: 6 }}
          />
          <div
            {...commonProps}
            style={{
              ...alignStyle,
              textDecoration: block.checked ? 'line-through' : 'none',
              opacity: block.checked ? 0.65 : 1,
            }}
          />
        </div>
      );
    }
    if (block.type === 'htmlSection') {
      return <section {...commonProps} />;
    }
    return <p {...commonProps} style={{ ...alignStyle, margin: 0 }} />;
  };

  return (
    <div
      className={`tx-block-row ${isActive ? 'tx-block-active' : ''}`}
      data-block-id={block.id}
      onClick={() => onFocus(block.id)}
      style={remotePeer ? { borderColor: remotePeer.color } : undefined}
    >
      {remotePeer && (
        <span className="tx-peer-pill" style={{ background: remotePeer.color }}>
          {remotePeer.name}
        </span>
      )}

      {!readOnly && (
        <div className="tx-block-gutter" contentEditable={false}>
          <button
            type="button"
            className="tx-gutter-btn"
            title={messages.addBlock}
            onClick={(e) => {
              e.stopPropagation();
              onOpenSlash(block.id);
            }}
          >
            <Plus size={12} />
          </button>
          <button
            type="button"
            className="tx-gutter-btn"
            title="Move Up"
            onClick={(e) => {
              e.stopPropagation();
              onMove(block.id, 'up');
            }}
          >
            <ArrowUp size={11} />
          </button>
          <button
            type="button"
            className="tx-gutter-btn"
            title="Move Down"
            onClick={(e) => {
              e.stopPropagation();
              onMove(block.id, 'down');
            }}
          >
            <ArrowDown size={11} />
          </button>
          <button
            type="button"
            className="tx-gutter-btn"
            title={messages.deleteBlock}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(block.id);
            }}
          >
            <Trash2 size={11} />
          </button>
        </div>
      )}

      <div className="tx-block-body">
        {block.type === 'divider' ? (
          <hr />
        ) : block.type === 'mermaid' ? (
          <MermaidBlock
            code={block.mermaidCode || block.text}
            isDark={isDark}
            messages={messages}
            readOnly={readOnly}
            onChange={(next) => onUpdate(block.id, { mermaidCode: next, text: next })}
          />
        ) : block.type === 'codeBlock' ? (
          <div className="tx-code-block" contentEditable={false}>
            <div className="tx-code-block-header">
              <span>{block.language || 'typescript'}</span>
              <span>Code</span>
            </div>
            <SyntaxCodeEditor
              value={block.text}
              language={(block.language as HighlightLang) || 'typescript'}
              readOnly={readOnly}
              minHeight={Math.max(96, block.text.split('\n').length * 24 + 28)}
              onChange={(next) => onUpdate(block.id, { text: next })}
            />
          </div>
        ) : block.type === 'image' ? (
          <figure style={{ margin: 0, textAlign: block.align || 'center' }} contentEditable={false}>
            <img
              src={block.src}
              alt={block.alt || ''}
              style={{ width: block.width || '100%', maxWidth: '100%' }}
            />
            {block.caption && (
              <figcaption style={{ fontSize: 12, color: 'var(--tx-muted)', marginTop: 4 }}>
                {block.caption}
              </figcaption>
            )}
          </figure>
        ) : block.type === 'table' ? (
          <table contentEditable={false}>
            <tbody>
              {(block.rows || []).map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => {
                    const CellTag = cell.header ? 'th' : 'td';
                    return (
                      <CellTag
                        key={cell.id}
                        contentEditable={!readOnly}
                        suppressContentEditableWarning
                        onBlur={(e) => {
                          const nextRows = (block.rows || []).map((r, ri) =>
                            ri === rIdx
                              ? r.map((c, ci) =>
                                  ci === cIdx ? { ...c, html: e.currentTarget.innerHTML } : c
                                )
                              : r
                          );
                          onUpdate(block.id, { rows: nextRows });
                        }}
                        dangerouslySetInnerHTML={{ __html: cell.html }}
                      />
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          renderEditableTag()
        )}
      </div>
    </div>
  );
};
