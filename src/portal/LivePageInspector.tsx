import React, { useCallback, useEffect, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowUp,
  Bold,
  Code,
  Code2,
  Crosshair,
  Download,
  GitBranch,
  Grid3x3,
  GripVertical,
  Image as ImageIcon,
  Italic,
  Pencil,
  Plus,
  RotateCcw,
  Ruler,
  Sparkles,
  Table2,
  Underline,
  X,
} from 'lucide-react';
import {
  checkLocalMcpHealth,
  getMessages,
  ImageUploadModal,
  LiquidSlider,
  McpConnectModal,
  MERMAID_TEMPLATES,
  requestMcpSelectionEdit,
} from '../editor';

export interface LivePageInspectorProps {
  rootRef: React.RefObject<HTMLElement | null>;
  isTR: boolean;
  editMode: boolean;
  showBgGrid: boolean;
  gridCols: number;
  gridGap: number;
  cardRadius: number;
  onToggleEditMode: () => void;
  onToggleBgGrid: () => void;
  onChangeGridCols: (cols: number) => void;
  onChangeGridGap: (gap: number) => void;
  onChangeCardRadius: (radius: number) => void;
  onAddCard: () => void;
  onExportHtml: () => void;
  onReset: () => void;
}

type ElementKind = 'text' | 'media' | 'grid' | 'box';

interface InspectedInfo {
  el: HTMLElement;
  kind: ElementKind;
  tag: string;
  classLabel: string;
  rect: DOMRect;
  display: string;
  fontSize: string;
  fontWeight: string;
  fontFamily: string;
  color: string;
  padding: string;
  margin: string;
  borderRadius: string;
  gap: string;
  opacity: string;
}

function classifyElement(el: HTMLElement): ElementKind {
  const explicit = el.getAttribute('data-tx-kind');
  if (explicit === 'grid' || explicit === 'media' || explicit === 'text') return explicit;
  const tag = el.tagName.toLowerCase();
  if (tag === 'img' || tag === 'svg' || tag === 'figure' || tag === 'picture') return 'media';
  const cs = window.getComputedStyle(el);
  if (cs.display.includes('grid')) return 'grid';
  if (/^(h[1-6]|p|span|strong|em|li|td|th|a|summary|blockquote)$/.test(tag)) return 'text';
  return 'box';
}

function readElementInfo(el: HTMLElement): InspectedInfo {
  const cs = window.getComputedStyle(el);
  const cls = typeof el.className === 'string'
    ? el.className
        .split(/\s+/)
        .filter((c) => c && !c.startsWith('live-'))
        .slice(0, 2)
        .map((c) => `.${c}`)
        .join('')
    : '';
  return {
    el,
    kind: classifyElement(el),
    tag: el.tagName.toLowerCase(),
    classLabel: cls,
    rect: el.getBoundingClientRect(),
    display: cs.display,
    fontSize: cs.fontSize,
    fontWeight: cs.fontWeight,
    fontFamily: cs.fontFamily.split(',')[0].replace(/["']/g, ''),
    color: cs.color,
    padding: cs.padding,
    margin: cs.margin,
    borderRadius: cs.borderRadius,
    gap: cs.gap,
    opacity: cs.opacity,
  };
}

function rgbToHex(rgb: string): string {
  const m = rgb.match(/\d+/g);
  if (!m || m.length < 3) return '#f1f5f9';
  return (
    '#' +
    m
      .slice(0, 3)
      .map((n) => Number(n).toString(16).padStart(2, '0'))
      .join('')
  );
}

export const LivePageInspector: React.FC<LivePageInspectorProps> = ({
  rootRef,
  isTR,
  editMode,
  showBgGrid,
  gridCols,
  gridGap,
  cardRadius,
  onToggleEditMode,
  onToggleBgGrid,
  onChangeGridCols,
  onChangeGridGap,
  onChangeCardRadius,
  onAddCard,
  onExportHtml,
  onReset,
}) => {
  const [inspectActive, setInspectActive] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showDomPanel, setShowDomPanel] = useState(false);
  const [mcpConnected, setMcpConnected] = useState(false);
  const [showMcpModal, setShowMcpModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showInlineMcpPrompt, setShowInlineMcpPrompt] = useState(false);
  const [mcpPromptInput, setMcpPromptInput] = useState('');
  const [mcpLoading, setMcpLoading] = useState(false);
  const [mcpProposedText, setMcpProposedText] = useState<string | null>(null);
  const [hovered, setHovered] = useState<InspectedInfo | null>(null);
  const [selected, setSelected] = useState<InspectedInfo | null>(null);
  const [toolbarAnchor, setToolbarAnchor] = useState<{ top: number; left: number } | null>(null);
  const dragOffsetRef = React.useRef<{ dx: number; dy: number } | null>(null);
  const locale = isTR ? 'tr' : 'en';
  const messages = getMessages(locale);
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  // Track viewport resize for live page dimensions readout
  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Clear selection when leaving edit mode
  useEffect(() => {
    if (!editMode) {
      setHovered(null);
      setSelected(null);
      setShowDomPanel(false);
      setShowInlineMcpPrompt(false);
      setMcpProposedText(null);
    } else {
      void checkLocalMcpHealth().then((st) => setMcpConnected(st.connected));
    }
  }, [editMode]);

  const handleOpenToolMcp = async () => {
    const st = await checkLocalMcpHealth();
    setMcpConnected(st.connected);
    if (!st.connected) {
      setShowMcpModal(true);
    } else {
      setShowInlineMcpPrompt((v) => !v);
      setMcpProposedText(null);
    }
  };

  const handleRunElementMcpPrompt = async () => {
    if (!selected || !mcpPromptInput.trim()) return;
    setMcpLoading(true);
    try {
      const currentText = selected.el.textContent?.trim() || selected.tag;
      const proposal = await requestMcpSelectionEdit({
        blockId: selected.tag,
        selectedText: currentText,
        prompt: mcpPromptInput.trim(),
      });
      setMcpProposedText(proposal.proposedText);
    } finally {
      setMcpLoading(false);
    }
  };

  const handleAcceptElementMcp = () => {
    if (!selected || mcpProposedText === null) return;
    selected.el.textContent = mcpProposedText;
    setMcpProposedText(null);
    setMcpPromptInput('');
    setShowInlineMcpPrompt(false);
    refreshSelected();
  };

  const formatSelection = (cmd: string) => {
    try {
      document.execCommand(cmd, false);
    } catch {
      // Ignore outside editable
    }
  };

  const insertImageAfterSelected = (payload: { src: string; alt: string; caption: string }) => {
    if (!selected) return;
    const figure = document.createElement('figure');
    figure.setAttribute('data-tx-kind', 'media');
    figure.style.margin = '14px auto';
    figure.style.textAlign = 'center';
    figure.style.maxWidth = '560px';
    const img = document.createElement('img');
    img.src = payload.src;
    img.alt = payload.alt || 'TexidorGL image';
    img.setAttribute('data-tx-kind', 'media');
    img.style.maxWidth = '100%';
    img.style.borderRadius = '12px';
    img.style.display = 'inline-block';
    figure.appendChild(img);
    if (payload.caption) {
      const cap = document.createElement('figcaption');
      cap.textContent = payload.caption;
      cap.style.fontSize = '12px';
      cap.style.opacity = '0.75';
      cap.style.marginTop = '6px';
      figure.appendChild(cap);
    }
    selected.el.insertAdjacentElement('afterend', figure);
    setSelected(readElementInfo(img));
  };

  const insertMermaidAfterSelected = async () => {
    if (!selected) return;
    const wrap = document.createElement('div');
    wrap.setAttribute('data-tx-kind', 'media');
    wrap.className = 'portal-card';
    wrap.style.margin = '14px auto';
    wrap.style.padding = '16px';
    wrap.style.textAlign = 'center';
    wrap.style.maxWidth = '680px';
    try {
      const mermaid = (await import('mermaid')).default;
      mermaid.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'loose' });
      const { svg } = await mermaid.render(
        `tx_live_mmd_${Date.now()}`,
        MERMAID_TEMPLATES['Flowchart LR']
      );
      wrap.innerHTML = svg;
    } catch {
      wrap.textContent = MERMAID_TEMPLATES['Flowchart LR'];
    }
    selected.el.insertAdjacentElement('afterend', wrap);
    setSelected(readElementInfo(wrap));
  };

  const insertTableAfterSelected = () => {
    if (!selected) return;
    const table = document.createElement('table');
    table.className = 'docs-table';
    table.style.margin = '14px 0';
    table.innerHTML = `<thead><tr><th contenteditable="true">${isTR ? 'Başlık 1' : 'Column 1'}</th><th contenteditable="true">${isTR ? 'Başlık 2' : 'Column 2'}</th></tr></thead><tbody><tr><td contenteditable="true">${isTR ? 'Değer 1' : 'Value 1'}</td><td contenteditable="true">${isTR ? 'Değer 2' : 'Value 2'}</td></tr></tbody>`;
    selected.el.insertAdjacentElement('afterend', table);
    setSelected(readElementInfo(table));
  };

  const insertCodeAfterSelected = () => {
    if (!selected) return;
    const pre = document.createElement('pre');
    pre.className = 'docs-code-box';
    pre.style.margin = '14px 0';
    pre.setAttribute('contenteditable', 'true');
    pre.textContent = `const editor = new TexidorGL({ backend: 'webgl2', mcp: true });`;
    selected.el.insertAdjacentElement('afterend', pre);
    setSelected(readElementInfo(pre));
  };

  const computeAnchor = useCallback((rect: DOMRect) => {
    const isNarrow = window.innerWidth <= 640;
    const estWidth = isNarrow ? window.innerWidth - 20 : 520;
    return {
      top: Math.max(60, Math.min(window.innerHeight - 120, rect.top - 52)),
      left: isNarrow
        ? 10
        : Math.min(Math.max(12, rect.left), Math.max(12, window.innerWidth - estWidth)),
    };
  }, []);

  const selectElement = useCallback(
    (el: HTMLElement) => {
      const info = readElementInfo(el);
      setSelected(info);
      setToolbarAnchor(computeAnchor(info.rect));
    },
    [computeAnchor]
  );

  // Refresh selected bounding rect on scroll/resize (without jumping toolbar during slider drag)
  const refreshSelected = useCallback(() => {
    setSelected((prev) => (prev ? readElementInfo(prev.el) : null));
  }, []);

  useEffect(() => {
    if (!selected) {
      setToolbarAnchor(null);
      return;
    }
    const onScrollOrResize = () => {
      const info = readElementInfo(selected.el);
      setSelected(info);
      setToolbarAnchor(computeAnchor(info.rect));
    };
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [selected?.el, computeAnchor]);

  // Chrome DevTools-style hover & click selection inside rootRef
  useEffect(() => {
    if (!editMode) return;
    const root = rootRef.current;
    if (!root) return;

    const isInspectorUi = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return true;
      return Boolean(target.closest('[data-tx-inspector-ui="true"]'));
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!inspectActive || isInspectorUi(e.target)) {
        setHovered(null);
        return;
      }
      const target = e.target as HTMLElement;
      if (!root.contains(target) || target === root) {
        setHovered(null);
        return;
      }
      // Don't hijack inside the embedded TexidorEditor component
      if (target.closest('.tx-shell')) {
        setHovered(null);
        return;
      }
      setHovered(readElementInfo(target));
    };

    const onClick = (e: MouseEvent) => {
      if (isInspectorUi(e.target)) return;
      const target = e.target as HTMLElement;
      if (!root.contains(target) || target === root || target.closest('.tx-shell')) return;
      if (target.closest('button, a')) return;
      selectElement(target);
    };

    document.addEventListener('mousemove', onMouseMove, true);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('mousemove', onMouseMove, true);
      document.removeEventListener('click', onClick, true);
    };
  }, [editMode, inspectActive, rootRef]);

  const getAncestorChain = (el: HTMLElement): HTMLElement[] => {
    const root = rootRef.current;
    const chain: HTMLElement[] = [];
    let cur: HTMLElement | null = el;
    while (cur && root && root.contains(cur) && cur !== root) {
      chain.unshift(cur);
      cur = cur.parentElement;
    }
    return chain.slice(-5);
  };

  const selectParentElement = useCallback(() => {
    const root = rootRef.current;
    if (!selected || !root) return;
    const parent = selected.el.parentElement;
    if (parent && root.contains(parent) && parent !== root) {
      selectElement(parent);
    }
  }, [selected, rootRef, selectElement]);

  useEffect(() => {
    if (!editMode || !selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key === 'ArrowUp') {
        e.preventDefault();
        selectParentElement();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editMode, selected, selectParentElement]);

  const applyStyle = (prop: keyof CSSStyleDeclaration, value: string) => {
    if (!selected) return;
    (selected.el.style as unknown as Record<string, string>)[prop as string] = value;
    setSelected(readElementInfo(selected.el));
  };

  const breakpoint =
    viewport.w >= 1280 ? 'XL' : viewport.w >= 1024 ? 'LG' : viewport.w >= 768 ? 'MD' : 'SM';

  const handleToolbarDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!toolbarAnchor) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOffsetRef.current = {
      dx: e.clientX - toolbarAnchor.left,
      dy: e.clientY - toolbarAnchor.top,
    };
  };

  const handleToolbarDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffsetRef.current || e.buttons !== 1) return;
    const nextLeft = Math.max(8, Math.min(window.innerWidth - 140, e.clientX - dragOffsetRef.current.dx));
    const nextTop = Math.max(8, Math.min(window.innerHeight - 52, e.clientY - dragOffsetRef.current.dy));
    setToolbarAnchor({ top: nextTop, left: nextLeft });
  };

  const handleToolbarDragEnd = () => {
    dragOffsetRef.current = null;
  };

  // Use locked anchor so dragging sliders never shifts the toolbar out from under the cursor
  const toolbarStyle: React.CSSProperties | undefined =
    selected && toolbarAnchor
      ? {
          position: 'fixed',
          top: toolbarAnchor.top,
          left: toolbarAnchor.left,
          zIndex: 9992,
        }
      : undefined;

  return (
    <>
      {/* 1. Fixed Circular Edit FAB Button */}
      <button
        type="button"
        data-tx-inspector-ui="true"
        className={`tx-fab-circle ${editMode ? 'is-active' : ''}`}
        onClick={onToggleEditMode}
        title={editMode ? (isTR ? 'Düzenlemeyi Kapat' : 'Exit Edit Mode') : (isTR ? 'Sayfayı Düzenle' : 'Edit Page')}
        aria-label="Toggle Page Edit Mode"
      >
        {editMode ? <X size={21} /> : <Pencil size={20} />}
      </button>

      {/* 2. Chrome DevTools-Style Hover Inspect Overlay */}
      {editMode && inspectActive && hovered && hovered.el !== selected?.el && (
        <div
          data-tx-inspector-ui="true"
          className="tx-inspect-box"
          style={{
            top: hovered.rect.top,
            left: hovered.rect.left,
            width: hovered.rect.width,
            height: hovered.rect.height,
          }}
        >
          <div className="tx-inspect-tooltip">
            <span className="tx-inspect-tag">
              {hovered.tag}
              {hovered.classLabel}
            </span>
            <span className="tx-inspect-dim">
              {Math.round(hovered.rect.width)} × {Math.round(hovered.rect.height)} px
            </span>
            <span className="tx-inspect-meta">
              {hovered.display} · {hovered.fontSize}
            </span>
          </div>
        </div>
      )}

      {/* 3. Selected Element Active Frame */}
      {editMode && selected && (
        <div
          data-tx-inspector-ui="true"
          className="tx-selected-box"
          style={{
            top: selected.rect.top,
            left: selected.rect.left,
            width: selected.rect.width,
            height: selected.rect.height,
          }}
        />
      )}

      {/* 3b. Interactive DOM Breadcrumb docked at the BOTTOM edge of the selected element */}
      {editMode && selected && (
        <div
          data-tx-inspector-ui="true"
          className="tx-breadcrumb-bar"
          style={{
            top: Math.min(viewport.h - 92, selected.rect.bottom + 6),
            left:
              viewport.w <= 640
                ? 10
                : Math.min(Math.max(12, selected.rect.left), Math.max(12, viewport.w - 360)),
          }}
        >
          <button
            type="button"
            className="tx-ctx-btn"
            style={{ height: 20, padding: '0 6px', gap: 3, fontSize: 10 }}
            onClick={selectParentElement}
            title={isTR ? 'Üst Öğeyi Seç (Alt+↑)' : 'Select Parent (Alt+↑)'}
          >
            <ArrowUp size={11} />
            <span>{isTR ? 'Üst' : 'Parent'}</span>
          </button>
          {getAncestorChain(selected.el).map((node, idx, arr) => {
            const info = readElementInfo(node);
            const isCurrent = idx === arr.length - 1;
            return (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="tx-breadcrumb-sep">›</span>}
                <button
                  type="button"
                  onClick={() => selectElement(node)}
                  className={`tx-breadcrumb-item ${isCurrent ? 'is-current' : ''}`}
                >
                  {info.tag}
                  {info.kind === 'grid' ? '.grid' : ''}
                </button>
              </React.Fragment>
            );
          })}
          <span className="tx-breadcrumb-dim">
            {Math.round(selected.rect.width)}×{Math.round(selected.rect.height)}px
          </span>
        </div>
      )}

      {/* 4. Contextual Floating Toolbar at the TOP edge of the Selected Element */}
      {editMode && selected && toolbarStyle && (
        <div data-tx-inspector-ui="true" className="tx-context-toolbar" style={toolbarStyle}>
          <div
            onPointerDown={handleToolbarDragStart}
            onPointerMove={handleToolbarDragMove}
            onPointerUp={handleToolbarDragEnd}
            title={isTR ? 'Araç çubuğunu sürükle' : 'Drag toolbar'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 18,
              height: 24,
              cursor: 'grab',
              color: '#94a3b8',
              touchAction: 'none',
              userSelect: 'none',
            }}
          >
            <GripVertical size={14} />
          </div>
          {selected.kind === 'text' && (
            <>
              <span className="tx-ctx-pill">{isTR ? 'Yazı' : 'Text'}</span>
              <LiquidSlider
                label="Size"
                value={parseInt(selected.fontSize, 10) || 16}
                min={12}
                max={64}
                unit="px"
                width={74}
                onChange={(v) => applyStyle('fontSize', `${v}px`)}
              />
              <select
                className="tx-ctx-select"
                value={selected.fontWeight}
                title="Font Weight"
                onChange={(e) => applyStyle('fontWeight', e.target.value)}
              >
                <option value="400">400</option>
                <option value="600">600</option>
                <option value="700">700</option>
                <option value="800">800</option>
              </select>
              <select
                className="tx-ctx-select"
                value=""
                title="Font Family"
                onChange={(e) => e.target.value && applyStyle('fontFamily', e.target.value)}
              >
                <option value="" disabled>{selected.fontFamily}</option>
                <option value="'Plus Jakarta Sans', sans-serif">Plus Jakarta</option>
                <option value="'Geist', sans-serif">Geist</option>
                <option value="'Inter', sans-serif">Inter</option>
                <option value="'JetBrains Mono', monospace">JetBrains Mono</option>
              </select>
              <input
                type="color"
                className="tx-ctx-color"
                value={rgbToHex(selected.color)}
                title="Text Color"
                onChange={(e) => applyStyle('color', e.target.value)}
              />
              <button type="button" className="tx-ctx-btn" onClick={() => formatSelection('bold')} title={messages.bold}>
                <Bold size={12} />
              </button>
              <button type="button" className="tx-ctx-btn" onClick={() => formatSelection('italic')} title={messages.italic}>
                <Italic size={12} />
              </button>
              <button type="button" className="tx-ctx-btn" onClick={() => formatSelection('underline')} title={messages.underline}>
                <Underline size={12} />
              </button>
              <button type="button" className="tx-ctx-btn" onClick={() => applyStyle('textAlign', 'left')} title="Left">
                <AlignLeft size={13} />
              </button>
              <button type="button" className="tx-ctx-btn" onClick={() => applyStyle('textAlign', 'center')} title="Center">
                <AlignCenter size={13} />
              </button>
              <button type="button" className="tx-ctx-btn" onClick={() => applyStyle('textAlign', 'right')} title="Right">
                <AlignRight size={13} />
              </button>
            </>
          )}

          {selected.kind === 'media' && (() => {
            const rawParent = selected.el.parentElement;
            const layoutParent =
              rawParent?.tagName.toLowerCase() === 'picture' ? rawParent.parentElement : rawParent;
            const parentRect = layoutParent?.getBoundingClientRect();
            const maxParentWidth = Math.max(
              Math.round(selected.rect.width),
              Math.round(parentRect?.width || viewport.w),
              120
            );
            return (
              <>
                <span className="tx-ctx-pill">{isTR ? 'Görsel' : 'Media'}</span>
                <LiquidSlider
                  label="W"
                  value={Math.round(selected.rect.width)}
                  min={32}
                  max={maxParentWidth}
                  unit="px"
                  width={92}
                  onChange={(v) => {
                    selected.el.style.maxWidth = '100%';
                    selected.el.style.marginInline = 'auto';
                    applyStyle('width', `${v}px`);
                  }}
                />
                <LiquidSlider
                  label="R"
                  value={parseInt(selected.borderRadius, 10) || 12}
                  min={0}
                  max={Math.round(Math.min(selected.rect.width, selected.rect.height) / 2) || 48}
                  unit="px"
                  width={64}
                  onChange={(v) => applyStyle('borderRadius', `${v}px`)}
                />
                <LiquidSlider
                  label="Op"
                  value={Number(selected.opacity) || 1}
                  min={0.2}
                  max={1}
                  step={0.1}
                  width={56}
                  onChange={(v) => applyStyle('opacity', String(v))}
                />
              </>
            );
          })()}

          {selected.kind === 'grid' && (
            <>
              <span className="tx-ctx-pill">Grid</span>
              <LiquidSlider
                label={isTR ? 'Sütun' : 'Cols'}
                value={gridCols}
                min={1}
                max={4}
                width={56}
                onChange={(v) => {
                  onChangeGridCols(v);
                  setTimeout(refreshSelected, 30);
                }}
              />
              <LiquidSlider
                label="Gap"
                value={gridGap}
                min={6}
                max={36}
                unit="px"
                width={68}
                onChange={(v) => {
                  onChangeGridGap(v);
                  setTimeout(refreshSelected, 30);
                }}
              />
              <LiquidSlider
                label="R"
                value={cardRadius}
                min={0}
                max={28}
                unit="px"
                width={60}
                onChange={(v) => onChangeCardRadius(v)}
              />
              <button type="button" className="tx-ctx-btn" onClick={onAddCard} title={isTR ? 'Kart Ekle' : 'Add Card'}>
                <Plus size={13} />
              </button>
            </>
          )}

          {selected.kind === 'box' && (
            <>
              <span className="tx-ctx-pill">{selected.tag}</span>
              <LiquidSlider
                label="Pad"
                value={parseInt(selected.padding, 10) || 16}
                min={0}
                max={64}
                unit="px"
                width={76}
                onChange={(v) => applyStyle('padding', `${v}px`)}
              />
              <LiquidSlider
                label="R"
                value={parseInt(selected.borderRadius, 10) || 14}
                min={0}
                max={48}
                unit="px"
                width={68}
                onChange={(v) => applyStyle('borderRadius', `${v}px`)}
              />
            </>
          )}

          <span className="tx-dock-sep" />

          <button
            type="button"
            className="tx-ctx-btn"
            onClick={() => setShowImageModal(true)}
            title={messages.image}
          >
            <ImageIcon size={13} />
          </button>
          <button
            type="button"
            className="tx-ctx-btn"
            onClick={() => void insertMermaidAfterSelected()}
            title={messages.mermaid}
          >
            <GitBranch size={13} />
          </button>
          <button
            type="button"
            className="tx-ctx-btn"
            onClick={insertTableAfterSelected}
            title={messages.table}
          >
            <Table2 size={13} />
          </button>
          <button
            type="button"
            className="tx-ctx-btn"
            onClick={insertCodeAfterSelected}
            title={messages.codeBlock}
          >
            <Code size={13} />
          </button>

          <button
            type="button"
            className="tx-ctx-btn tx-ctx-btn-mcp"
            onClick={() => void handleOpenToolMcp()}
            title={messages.mcpPrompt}
          >
            <span
              className="tx-dot"
              style={{ width: 6, height: 6, background: mcpConnected ? '#10b981' : '#f59e0b' }}
            />
            <Sparkles size={12} />
            <span style={{ fontSize: 11, fontWeight: 700 }}>MCP</span>
          </button>

          <button type="button" className="tx-ctx-btn" onClick={() => setShowDomPanel((v) => !v)} title="DOM Inspector">
            <Code2 size={13} />
          </button>
          <button
            type="button"
            className="tx-ctx-btn"
            onClick={() => {
              setSelected(null);
              setShowInlineMcpPrompt(false);
              setMcpProposedText(null);
            }}
            title="Close"
          >
            <X size={13} />
          </button>

          {showInlineMcpPrompt && (
            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                marginTop: 4,
                paddingTop: 6,
                borderTop: '1px solid rgba(148, 163, 184, 0.2)',
              }}
            >
              <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                <input
                  className="tx-input"
                  style={{ height: 28, fontSize: 12, minWidth: 120, flex: 1 }}
                  value={mcpPromptInput}
                  onChange={(e) => setMcpPromptInput(e.target.value)}
                  placeholder={messages.mcpPlaceholder}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void handleRunElementMcpPrompt();
                  }}
                />
                <button
                  type="button"
                  className="tx-ctx-btn"
                  style={{ background: '#6366f1', borderColor: 'transparent', padding: '0 10px', height: 28 }}
                  disabled={mcpLoading || !mcpPromptInput.trim()}
                  onClick={() => void handleRunElementMcpPrompt()}
                >
                  {mcpLoading ? '...' : messages.mcpRun}
                </button>
                {!mcpConnected && (
                  <button
                    type="button"
                    className="tx-ctx-btn"
                    style={{ height: 28, padding: '0 8px' }}
                    onClick={() => setShowMcpModal(true)}
                  >
                    {messages.mcpHowToConnect}
                  </button>
                )}
              </div>
              {mcpProposedText !== null && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div className="tx-diff-added" style={{ fontSize: 12 }}>{mcpProposedText}</div>
                  <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                    <button type="button" className="tx-ctx-btn" onClick={() => setMcpProposedText(null)}>
                      {messages.mcpReject}
                    </button>
                    <button
                      type="button"
                      className="tx-ctx-btn"
                      style={{ background: '#10b981', borderColor: 'transparent', padding: '0 10px' }}
                      onClick={handleAcceptElementMcp}
                    >
                      {messages.mcpAccept}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {showMcpModal && (
        <McpConnectModal
          locale={locale}
          onConnected={() => {
            setMcpConnected(true);
            setShowMcpModal(false);
            setShowInlineMcpPrompt(true);
          }}
          onContinueStandalone={() => {
            setShowInlineMcpPrompt(true);
          }}
          onClose={() => setShowMcpModal(false)}
        />
      )}

      {showImageModal && (
        <ImageUploadModal
          messages={messages}
          onInsert={insertImageAfterSelected}
          onClose={() => setShowImageModal(false)}
        />
      )}

      {/* 5. Compact DOM Properties Popover (when toggled from dock or context toolbar) */}
      {editMode && showDomPanel && (
        <div data-tx-inspector-ui="true" className="tx-dom-popover">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: 12 }}>DOM &amp; Computed CSS</strong>
            <button type="button" className="tx-ctx-btn" onClick={() => setShowDomPanel(false)}>
              <X size={12} />
            </button>
          </div>
          {selected ? (
            <div className="tx-dom-grid">
              <span>Element</span><code>&lt;{selected.tag}&gt;{selected.classLabel}</code>
              <span>Size</span><code>{Math.round(selected.rect.width)} × {Math.round(selected.rect.height)} px</code>
              <span>Display</span><code>{selected.display}</code>
              <span>Font</span><code>{selected.fontSize} / {selected.fontWeight} ({selected.fontFamily})</code>
              <span>Padding</span><code>{selected.padding}</code>
              <span>Margin</span><code>{selected.margin}</code>
              <span>Radius</span><code>{selected.borderRadius}</code>
              <span>Gap</span><code>{selected.gap}</code>
            </div>
          ) : (
            <div style={{ fontSize: 12, color: 'var(--uxu-text-muted)' }}>
              {isTR ? 'Özelliklerini görmek için sayfada herhangi bir öğeye tıklayın.' : 'Click any element on the page to inspect its DOM properties.'}
            </div>
          )}
        </div>
      )}

      {/* 6. Minimal Bottom-Center Floating Dock (only visible in Edit Mode) */}
      {editMode && (
        <div data-tx-inspector-ui="true" className="tx-bottom-dock" role="toolbar" aria-label="Page Inspector Dock">
          <button
            type="button"
            className={`tx-dock-btn ${inspectActive ? 'is-active' : ''}`}
            onClick={() => setInspectActive((v) => !v)}
            title={isTR ? 'Chrome Tarzı Inspect' : 'Chrome-style Inspect'}
          >
            <Crosshair size={13} />
            <span>Inspect</span>
          </button>

          <button
            type="button"
            className={`tx-dock-btn ${showBgGrid ? 'is-active' : ''}`}
            onClick={onToggleBgGrid}
            title={isTR ? 'Gridleri Göster / Gizle' : 'Toggle Grids'}
          >
            <Grid3x3 size={13} />
            <span>{isTR ? 'Grid' : 'Grids'}</span>
          </button>

          <button
            type="button"
            className={`tx-dock-btn ${showDimensions ? 'is-active' : ''}`}
            onClick={() => setShowDimensions((v) => !v)}
            title={isTR ? 'Sayfa Ölçüsünü Göster' : 'Show Page Dimensions'}
          >
            <Ruler size={13} />
            {showDimensions && (
              <span style={{ fontFamily: 'var(--uxu-font-mono)', fontSize: 11 }}>
                {viewport.w}×{viewport.h} · {breakpoint}
              </span>
            )}
          </button>

          <button
            type="button"
            className={`tx-dock-btn ${showDomPanel ? 'is-active' : ''}`}
            onClick={() => setShowDomPanel((v) => !v)}
            title={isTR ? 'DOM Bileşen Özellikleri' : 'DOM Properties'}
          >
            <Code2 size={13} />
            <span>DOM</span>
          </button>

          <span className="tx-dock-sep" />
          <button type="button" className="tx-dock-btn" onClick={onExportHtml} title="Export W3C HTML">
            <Download size={13} />
            <span>HTML</span>
          </button>
          <button type="button" className="tx-dock-btn" onClick={onReset} title="Reset">
            <RotateCcw size={13} />
          </button>
        </div>
      )}

      {/* Subtle Grid Outline Highlight when Grids + Edit Mode active */}
      {editMode && showBgGrid && (
        <style>{`
          [data-tx-kind="grid"] {
            outline: 1.5px dashed rgba(56, 189, 248, 0.65) !important;
            outline-offset: 4px;
          }
          [data-tx-kind="grid"] > * {
            outline: 1px dotted rgba(99, 102, 241, 0.45);
          }
        `}</style>
      )}
    </>
  );
};
