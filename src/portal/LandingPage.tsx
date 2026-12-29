import React, { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Cpu,
  Download,
  FileCode2,
  GitBranch,
  Grid3x3,
  Image as ImageIcon,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Terminal,
  Trash2,
  Users,
} from 'lucide-react';
import { TexidorEditor } from '../editor';
import { HERO_DEMO_MARKDOWN_EN, HERO_DEMO_MARKDOWN_TR } from './demoContent';
import { TexidorGLLogo } from './TexidorGLLogo';

export interface LandingPageProps {
  isDark: boolean;
  lang: 'tr' | 'en';
  onOpenDocs: (topic?: string) => void;
  onOpenStudio: () => void;
  onToggleTheme: () => void;
  onToggleLang: () => void;
}

interface FeatureCardItem {
  id: string;
  iconKey: 'cpu' | 'html' | 'mermaid' | 'mcp' | 'image' | 'collab';
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  topic: string;
}

const INITIAL_FEATURES: FeatureCardItem[] = [
  {
    id: 'f-webgl',
    iconKey: 'cpu',
    titleTr: 'WebGL2 Birincil + WebGPU',
    titleEn: 'WebGL2 Primary + WebGPU',
    descTr: 'Instanced Glyph Texture Atlas, 60–120 FPS akıcı viewport, tek draw call metin çizimi ve opsiyonel WebGPU WGSL backend.',
    descEn: 'Instanced Glyph Texture Atlas, 60–120 FPS smooth viewport, single-draw-call text quads, and optional WebGPU WGSL backend.',
    topic: 'webgl2-engine',
  },
  {
    id: 'f-html',
    iconKey: 'html',
    titleTr: 'Canlı Sayfa & W3C HTML5 Düzenleme',
    titleEn: 'Live Page & W3C HTML5 Editing',
    descTr: 'Herhangi bir HTML sayfasını Google Docs kolaylığında doğrudan düzenleyin; @layer texidor-content ile hedef sayfada sıfır sapma.',
    descEn: 'Edit any HTML page directly with Google Docs ease; @layer texidor-content guarantees zero drift on your target site.',
    topic: 'html-w3c',
  },
  {
    id: 'f-md',
    iconKey: 'mermaid',
    titleTr: 'Renkli Kod, Markdown & Mermaid',
    titleEn: 'Colored Code, Markdown & Mermaid',
    descTr: 'Sözdizimi renklendirmeli HTML/Markdown/Kod editörü, tam ekran modu ve canlı Mermaid Flowchart diyagramları.',
    descEn: 'Syntax-highlighted HTML/Markdown/Code editor, fullscreen mode, and live interactive Mermaid flowcharts.',
    topic: 'markdown-mermaid',
  },
  {
    id: 'f-mcp',
    iconKey: 'mcp',
    titleTr: 'Yerel MCP & AI Prompt (Ctrl+K)',
    titleEn: 'Local MCP & AI Prompt (Ctrl+K)',
    descTr: 'Paragrafı seçip niyetinizi yazın; Antigravity, Claude veya Cursor MCP köprüsüyle streaming satır içi Diff uygulayın.',
    descEn: 'Select any paragraph and type your intent; stream inline visual Diffs via Antigravity, Claude, or Cursor MCP.',
    topic: 'mcp-ai',
  },
  {
    id: 'f-img',
    iconKey: 'image',
    titleTr: 'Base64 & Backend Resim Yükleme',
    titleEn: 'Base64 & Backend Image Upload',
    descTr: 'Tek tıkla Base64 gömme veya Pre-Production backend endpoint’ine ilerleme çubuklu multipart/presigned yükleme.',
    descEn: 'Choose instant Base64 embedding or pre-production backend upload with progress, auth headers, and custom parsers.',
    topic: 'image-upload',
  },
  {
    id: 'f-collab',
    iconKey: 'collab',
    titleTr: 'Yjs CRDT Çoklu Çalışma & SDK',
    titleEn: 'Yjs CRDT Collab & Plugin SDK',
    descTr: 'BroadcastChannel + WebSocket ile eşzamanlı düzenleme, uzaktan kullanıcı imleçleri ve genişletilebilir Plugin SDK.',
    descEn: 'Real-time multi-tab & WebSocket collaboration with live peer cursors and an extensible TypeScript Plugin SDK.',
    topic: 'collaboration',
  },
];

function renderIcon(key: FeatureCardItem['iconKey']) {
  switch (key) {
    case 'cpu': return <Cpu size={18} />;
    case 'html': return <FileCode2 size={18} />;
    case 'mermaid': return <GitBranch size={18} />;
    case 'mcp': return <Sparkles size={18} />;
    case 'image': return <ImageIcon size={18} />;
    default: return <Users size={18} />;
  }
}

export const LandingPage: React.FC<LandingPageProps> = ({
  isDark,
  lang,
  onOpenDocs,
  onOpenStudio,
  onToggleTheme,
  onToggleLang,
}) => {
  const isTR = lang === 'tr';
  const mainRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);

  // Live Page Edit Mode & Visual Design / Grid / Typography State
  const [editMode, setEditMode] = useState(false);
  const [gridCols, setGridCols] = useState<number>(3);
  const [gridGap, setGridGap] = useState<number>(14);
  const [cardRadius, setCardRadius] = useState<number>(14);
  const [showBgGrid, setShowBgGrid] = useState<boolean>(true);
  const [bgGridSize, setBgGridSize] = useState<number>(36);
  const [fontFamily, setFontFamily] = useState<string>("'Plus Jakarta Sans', 'Geist', sans-serif");
  const [fontScale, setFontScale] = useState<number>(100);
  const [heroAlign, setHeroAlign] = useState<'left' | 'center' | 'right'>('center');
  const [features, setFeatures] = useState<FeatureCardItem[]>(INITIAL_FEATURES);
  const [showInlineEditor, setShowInlineEditor] = useState<boolean>(true);

  const copyInstall = () => {
    navigator.clipboard?.writeText('npm install texidorgl').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const resetPageDesign = () => {
    setGridCols(3);
    setGridGap(14);
    setCardRadius(14);
    setShowBgGrid(true);
    setBgGridSize(36);
    setFontFamily("'Plus Jakarta Sans', 'Geist', sans-serif");
    setFontScale(100);
    setHeroAlign('center');
    setFeatures(INITIAL_FEATURES);
  };

  const exportEditedPageHtml = () => {
    const htmlBody = mainRef.current?.innerHTML || '';
    const fullDoc = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TexidorGL — Exported W3C Page</title>
  <style>
    @layer texidor-page {
      body {
        margin: 0;
        padding: 28px 20px;
        font-family: ${fontFamily};
        font-size: ${fontScale}%;
        background: ${isDark ? '#06070c' : '#faf9fe'};
        color: ${isDark ? '#f1f5f9' : '#0f172a'};
      }
      main { max-width: 1180px; margin: 0 auto; }
      .portal-card { border: 1px solid rgba(148,163,184,0.2); border-radius: ${cardRadius}px; padding: 18px; }
    }
  </style>
</head>
<body>
  <main>${htmlBody}</main>
</body>
</html>`;
    const blob = new Blob([fullDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'texidorgl-edited-page.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const addFeatureCard = () => {
    setFeatures((prev) => [
      ...prev,
      {
        id: `f-custom-${Date.now()}`,
        iconKey: 'mcp',
        titleTr: 'Yeni Özellik Kartı',
        titleEn: 'New Feature Card',
        descTr: 'Bu kartı doğrudan tıklayıp düzenleyebilir, grid sütun sayısını ve köşe yuvarlaklığını anlık değiştirebilirsiniz.',
        descEn: 'Click directly to edit this card, adjust grid columns and border radius live.',
        topic: 'getting-started',
      },
    ]);
  };

  return (
    <div
      className={`portal-root ${showBgGrid ? 'portal-grid-bg' : ''} ${isDark ? '' : 'portal-light'}`}
      style={{
        fontFamily,
        fontSize: `${fontScale}%`,
        backgroundSize: showBgGrid ? `${bgGridSize}px ${bgGridSize}px, ${bgGridSize}px ${bgGridSize}px, 100% 100%` : undefined,
      }}
    >
      <header className="portal-header">
        <div className="portal-header-inner">
          <div className="portal-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <TexidorGLLogo size={32} />
            <span>TexidorGL</span>
            <span className="portal-brand-badge">v{__TEXIDORGL_VERSION__}</span>
          </div>

          <nav className="portal-nav">
            <button
              type="button"
              className={`portal-btn ${editMode ? 'portal-btn-primary' : ''}`}
              onClick={() => setEditMode((v) => !v)}
            >
              <Pencil size={13} />
              {editMode
                ? isTR ? 'Düzenleme Modu: AÇIK' : 'Edit Mode: ON'
                : isTR ? 'Sayfayı Düzenle' : 'Edit This Page'}
            </button>
            <button type="button" className="portal-btn" onClick={() => onOpenDocs('getting-started')}>
              <BookOpen size={14} />
              {isTR ? 'Dokümantasyon' : 'Docs'}
            </button>
            <button type="button" className="portal-btn portal-btn-primary" onClick={onOpenStudio}>
              {isTR ? 'Studio’yu Aç' : 'Open Studio'}
              <ArrowRight size={14} />
            </button>
            <div className="portal-lang-switch" role="group" aria-label="Language">
              <button
                type="button"
                className={`portal-lang-btn ${lang === 'tr' ? 'is-active' : ''}`}
                onClick={() => lang !== 'tr' && onToggleLang()}
              >
                TR
              </button>
              <button
                type="button"
                className={`portal-lang-btn ${lang === 'en' ? 'is-active' : ''}`}
                onClick={() => lang !== 'en' && onToggleLang()}
              >
                EN
              </button>
            </div>
            <button type="button" className="portal-btn" onClick={onToggleTheme} aria-label="Theme">
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </nav>
        </div>
      </header>

      {editMode && (
        <div className="live-inspector-bar">
          <div className="live-inspector-inner">
            <span className="tx-badge" style={{ background: '#6366f1', color: '#fff', border: 0 }}>
              <Grid3x3 size={12} />
              {isTR ? 'Canlı Sayfa & Grid Düzenleyici' : 'Live Page & Grid Inspector'}
            </span>

            <label className="uxu-doc-config-item">
              <span>{isTR ? 'Sütun' : 'Cols'}:</span>
              <select
                className="uxu-doc-config-select"
                value={gridCols}
                onChange={(e) => setGridCols(Number(e.target.value))}
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
                <option value={4}>4</option>
              </select>
            </label>

            <label className="uxu-doc-config-item">
              <span>Gap:</span>
              <input type="range" min={8} max={32} value={gridGap} onChange={(e) => setGridGap(Number(e.target.value))} style={{ width: 68 }} />
              <span>{gridGap}px</span>
            </label>

            <label className="uxu-doc-config-item">
              <span>Radius:</span>
              <input type="range" min={4} max={24} value={cardRadius} onChange={(e) => setCardRadius(Number(e.target.value))} style={{ width: 60 }} />
            </label>

            <label className="uxu-doc-config-item">
              <span>{isTR ? 'Dizgi' : 'Font'}:</span>
              <select className="uxu-doc-config-select" value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
                <option value="'Plus Jakarta Sans', 'Geist', sans-serif">Plus Jakarta</option>
                <option value="'Geist', 'Inter', sans-serif">Geist</option>
                <option value="'Inter', system-ui, sans-serif">Inter</option>
                <option value="'JetBrains Mono', monospace">JetBrains Mono</option>
              </select>
            </label>

            <label className="uxu-doc-config-item">
              <span>{isTR ? 'Ölçek' : 'Scale'}:</span>
              <input type="range" min={85} max={115} value={fontScale} onChange={(e) => setFontScale(Number(e.target.value))} style={{ width: 58 }} />
              <span>{fontScale}%</span>
            </label>

            <div style={{ display: 'inline-flex', gap: 2 }}>
              <button type="button" className="tx-mini-btn" onClick={() => setHeroAlign('left')} title="Left"><AlignLeft size={12} /></button>
              <button type="button" className="tx-mini-btn" onClick={() => setHeroAlign('center')} title="Center"><AlignCenter size={12} /></button>
              <button type="button" className="tx-mini-btn" onClick={() => setHeroAlign('right')} title="Right"><AlignRight size={12} /></button>
            </div>

            <label className="uxu-doc-config-item">
              <input type="checkbox" checked={showBgGrid} onChange={(e) => setShowBgGrid(e.target.checked)} />
              <span>Grid ({bgGridSize}px)</span>
              {showBgGrid && (
                <input type="range" min={20} max={56} step={4} value={bgGridSize} onChange={(e) => setBgGridSize(Number(e.target.value))} style={{ width: 50 }} />
              )}
            </label>

            <button type="button" className="tx-mini-btn" onClick={addFeatureCard}>
              <Plus size={12} />
              {isTR ? 'Kart Ekle' : 'Add Card'}
            </button>

            <button type="button" className="tx-mini-btn" style={{ background: '#10b981', color: '#fff', borderColor: 'transparent' }} onClick={exportEditedPageHtml}>
              <Download size={12} />
              {isTR ? 'W3C HTML Export' : 'Export W3C HTML'}
            </button>

            <button type="button" className="tx-mini-btn" onClick={resetPageDesign} title="Reset">
              <RotateCcw size={12} />
            </button>
          </div>
        </div>
      )}

      <main ref={mainRef} className="portal-container">
        <section
          className="portal-section"
          style={{
            textAlign: heroAlign,
            maxWidth: 820,
            margin: '0 auto 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: heroAlign === 'center' ? 'center' : heroAlign === 'right' ? 'flex-end' : 'flex-start',
          }}
        >
          {/* Big 3D Fluent Hero Logo */}
          <div style={{ marginBottom: 14 }}>
            <TexidorGLLogo size={84} />
          </div>

          <div
            contentEditable={editMode}
            suppressContentEditableWarning
            className={editMode ? 'live-editable' : ''}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '4px 12px',
              borderRadius: 999,
              border: '1px solid rgba(99, 102, 241, 0.35)',
              background: 'var(--uxu-primary-container)',
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--uxu-primary)',
              marginBottom: 12,
            }}
          >
            <Sparkles size={13} />
            {isTR
              ? '2027 Standartlarında WebGL2 / WebGPU HTML + Markdown + Mermaid Editörü'
              : '2027-Ready WebGL2 / WebGPU HTML + Markdown + Mermaid Editor'}
          </div>

          <h1
            contentEditable={editMode}
            suppressContentEditableWarning
            className={editMode ? 'live-editable' : ''}
            style={{
              fontSize: 'clamp(1.95rem, 4.2vw, 3.1rem)',
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              margin: '0 0 10px',
            }}
          >
            {isTR
              ? 'Bu Sayfanın Kendisini Bile Google Docs Gibi Düzenleyin'
              : 'Edit Even This Landing Page Like Google Docs'}
          </h1>

          <p
            contentEditable={editMode}
            suppressContentEditableWarning
            className={editMode ? 'live-editable' : ''}
            style={{
              fontSize: 15.5,
              lineHeight: 1.6,
              color: 'var(--uxu-text-secondary)',
              margin: '0 0 16px',
            }}
          >
            {isTR
              ? 'Üstteki "Sayfayı Düzenle" düğmesine basın; bu sayfadaki tüm metinleri, kart objelerini, grid sütunlarını ve dizgiyi doğrudan düzenleyip temiz W3C HTML5 olarak dışa aktarın.'
              : 'Click "Edit This Page" to modify every heading, card object, grid column, and typography token directly on this page and export clean W3C HTML5.'}
          </p>

          <div style={{ display: 'flex', justifyContent: heroAlign === 'center' ? 'center' : 'flex-start', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="portal-btn portal-btn-primary"
              onClick={() => setEditMode((v) => !v)}
              style={{ height: 39, padding: '0 18px', fontSize: 13.5 }}
            >
              <Pencil size={14} />
              {editMode
                ? isTR ? 'Düzenlemeyi Bitir' : 'Finish Editing'
                : isTR ? 'Bu Sayfayı Düzenle' : 'Edit This Page Live'}
            </button>
            <button
              type="button"
              className="portal-btn"
              onClick={() => onOpenDocs('mcp-ai')}
              style={{ height: 39, padding: '0 16px', fontSize: 13.5 }}
            >
              <BookOpen size={14} />
              {isTR ? 'Dokümanlar & MCP' : 'Docs & MCP'}
            </button>
            <button
              type="button"
              className="portal-btn"
              onClick={copyInstall}
              style={{ height: 39, fontFamily: 'var(--uxu-font-mono)', fontSize: 12.5 }}
            >
              <Terminal size={14} />
              npm install texidorgl
              {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
            </button>
          </div>
        </section>

        {/* Live Editable Feature Grid */}
        <section className="portal-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2
              contentEditable={editMode}
              suppressContentEditableWarning
              className={editMode ? 'live-editable' : ''}
              style={{ fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}
            >
              {isTR ? 'Öne Çıkan Yetenekler' : 'Core Capabilities'}
            </h2>
            {editMode && (
              <button type="button" className="tx-mini-btn" onClick={addFeatureCard}>
                <Plus size={12} />
                {isTR ? 'Obje Ekle' : 'Add Object'}
              </button>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
              gap: `${gridGap}px`,
            }}
          >
            {features.map((f) => (
              <div
                key={f.id}
                className={`portal-card ${editMode ? '' : 'portal-card-hover'}`}
                style={{
                  borderRadius: `${cardRadius}px`,
                  cursor: editMode ? 'default' : 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  position: 'relative',
                }}
                onClick={() => {
                  if (!editMode) onOpenDocs(f.topic);
                }}
              >
                {editMode && (
                  <button
                    type="button"
                    className="tx-mini-btn"
                    style={{ position: 'absolute', top: 10, right: 10 }}
                    title="Delete card"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFeatures((prev) => prev.filter((item) => item.id !== f.id));
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                )}
                <div style={{ color: 'var(--uxu-primary)' }}>{renderIcon(f.iconKey)}</div>
                <strong
                  contentEditable={editMode}
                  suppressContentEditableWarning
                  className={editMode ? 'live-editable' : ''}
                  style={{ fontSize: 15 }}
                >
                  {isTR ? f.titleTr : f.titleEn}
                </strong>
                <p
                  contentEditable={editMode}
                  suppressContentEditableWarning
                  className={editMode ? 'live-editable' : ''}
                  style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--uxu-text-secondary)' }}
                >
                  {isTR ? f.descTr : f.descEn}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Embedded TexidorEditor Showcase */}
        <section className="portal-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>
              {isTR ? 'Canlı Bileşen Önizlemesi (WebGL2 / Markdown / Mermaid / MCP)' : 'Live Component Preview (WebGL2 / Markdown / Mermaid / MCP)'}
            </h2>
            <button type="button" className="tx-mini-btn" onClick={() => setShowInlineEditor((v) => !v)}>
              {showInlineEditor ? (isTR ? 'Gizle' : 'Hide') : (isTR ? 'Göster' : 'Show')}
            </button>
          </div>
          {showInlineEditor && (
            <TexidorEditor
              key={lang}
              initialMarkdown={isTR ? HERO_DEMO_MARKDOWN_TR : HERO_DEMO_MARKDOWN_EN}
              locale={lang}
              theme={isDark ? 'dark' : 'light'}
              collabRoom="texidorgl-landing-demo"
              height={460}
            />
          )}
        </section>

        <section className="portal-section portal-card" style={{ borderRadius: `${cardRadius}px`, overflowX: 'auto' }}>
          <h2
            contentEditable={editMode}
            suppressContentEditableWarning
            className={editMode ? 'live-editable' : ''}
            style={{ fontSize: 20, fontWeight: 800, margin: '0 0 10px' }}
          >
            {isTR ? 'Modern Editörler Karşılaştırması' : 'Modern Editor Comparison'}
          </h2>
          <table className="docs-table">
            <thead>
              <tr>
                <th>{isTR ? 'Özellik' : 'Feature'}</th>
                <th>TexidorGL</th>
                <th>TipTap</th>
                <th>Lexical</th>
                <th>Plate</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>WebGL2 + WebGPU Render</td>
                <td contentEditable={editMode} suppressContentEditableWarning>✅ {isTR ? 'Yerleşik' : 'Built-in'}</td>
                <td>❌ DOM</td>
                <td>❌ DOM</td>
                <td>❌ DOM</td>
              </tr>
              <tr>
                <td>{isTR ? 'Canlı Sayfa & Grid Edit Mode' : 'Live Page & Grid Edit Mode'}</td>
                <td contentEditable={editMode} suppressContentEditableWarning>✅ {isTR ? 'Yerleşik' : 'Built-in'}</td>
                <td>❌</td>
                <td>❌</td>
                <td>❌</td>
              </tr>
              <tr>
                <td>HTML + Markdown + Mermaid</td>
                <td contentEditable={editMode} suppressContentEditableWarning>✅ {isTR ? 'Renkli & Canlı' : 'Colored & Live'}</td>
                <td>⚠️ {isTR ? 'Eklenti' : 'Plugins'}</td>
                <td>⚠️ {isTR ? 'Özel Kod' : 'Custom'}</td>
                <td>⚠️ {isTR ? 'Eklenti' : 'Plugins'}</td>
              </tr>
              <tr>
                <td>{isTR ? 'Yerel MCP & AI Diff' : 'Local MCP & AI Diff'}</td>
                <td contentEditable={editMode} suppressContentEditableWarning>✅ MIT {isTR ? 'Ücretsiz' : 'Free'}</td>
                <td>💳 {isTR ? 'Ücretli' : 'Paid'}</td>
                <td>❌</td>
                <td>⚠️</td>
              </tr>
              <tr>
                <td>Yjs CRDT Multiplayer</td>
                <td contentEditable={editMode} suppressContentEditableWarning>✅ MIT {isTR ? 'Ücretsiz' : 'Free'}</td>
                <td>💳 Cloud / Pro</td>
                <td>⚠️ {isTR ? 'Topluluk' : 'Community'}</td>
                <td>⚠️</td>
              </tr>
            </tbody>
          </table>
        </section>

        <footer
          style={{
            textAlign: 'center',
            padding: '16px 0 4px',
            fontSize: 12.5,
            color: 'var(--uxu-text-muted)',
            borderTop: '1px solid var(--uxu-border-subtle)',
          }}
        >
          TexidorGL v{__TEXIDORGL_VERSION__} · MIT License · Trunçgil Teknoloji ·{' '}
          <a href="https://github.com/umitunc/texidorgl" target="_blank" rel="noreferrer">
            GitHub
          </a>{' '}
          ·{' '}
          <a href="https://www.npmjs.com/package/texidorgl" target="_blank" rel="noreferrer">
            NPM
          </a>
        </footer>
      </main>
    </div>
  );
};
