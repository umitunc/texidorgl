import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Cpu,
  FileCode2,
  GitBranch,
  Image as ImageIcon,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Terminal,
  Trash2,
  Users,
} from 'lucide-react';
import { TexidorEditor } from '../editor';
import { HERO_DEMO_MARKDOWN_EN, HERO_DEMO_MARKDOWN_TR } from './demoContent';
import { LivePageInspector } from './LivePageInspector';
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
    setFeatures(INITIAL_FEATURES);
    mainRef.current?.querySelectorAll<HTMLElement>('[style]').forEach((el) => {
      if (!el.closest('.tx-shell') && !el.hasAttribute('data-tx-keep-style')) {
        el.removeAttribute('style');
      }
    });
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
        font-family: 'Plus Jakarta Sans', 'Geist', sans-serif;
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
      style={{ paddingBottom: 72 }}
    >
      <header className="portal-header">
        <div className="portal-header-inner">
          <div className="portal-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <TexidorGLLogo size={32} />
            <span>TexidorGL</span>
            <span className="portal-brand-badge">v{__TEXIDORGL_VERSION__}</span>
          </div>

          <nav className="portal-nav">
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

      <main ref={mainRef} className="portal-container">
        <section
          className="portal-section"
          data-tx-keep-style="true"
          style={{
            textAlign: 'center',
            maxWidth: 1060,
            margin: '0 auto 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* Big 512px Responsive 3D Isometric Hero Logo */}
          <div
            data-tx-kind="media"
            data-tx-keep-style="true"
            style={{
              width: '100%',
              margin: '0 auto 12px',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <picture
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <source
                type="image/webp"
                srcSet="/logo-256.webp 256w, /logo-512.webp 512w, /logo-1024.webp 1024w"
                sizes="(max-width: 640px) 86vw, 512px"
              />
              <img
                src="/logo-512.webp"
                alt="TexidorGL 3D Logo"
                width={512}
                height={512}
                fetchPriority="high"
                draggable={false}
                data-tx-kind="media"
                style={{
                  width: 'min(512px, 86vw)',
                  maxWidth: '100%',
                  height: 'auto',
                  objectFit: 'contain',
                  display: 'block',
                  marginInline: 'auto',
                  filter:
                    'drop-shadow(0 18px 40px rgba(110, 92, 246, 0.34)) drop-shadow(0 6px 18px rgba(244, 114, 106, 0.22))',
                }}
              />
            </picture>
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
              ? 'React İçin 2027 Standartlarında WebGL2 & W3C HTML Editörü'
              : '2027-Ready WebGL2 & W3C HTML Editor for React'}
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
              ? 'Modern, Hızlı ve Güçlü W3C HTML Editörü'
              : 'Modern, Fast & Powerful W3C HTML Editor'}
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
              ? 'Bildiğiniz klasik HTML ve zengin metin editörlerinin tüm araçlarını WebGL2 hızıyla sunar; üstelik canlı sayfa/grid düzenleme, renkli HTML kaynak, Markdown, Mermaid, Base64/Backend görsel yükleme, Yjs CRDT ve yerel MCP AI düzenlemeyi yerleşik getirir.'
              : 'Every classic WYSIWYG HTML & rich-text tool accelerated by WebGL2—plus live page/grid editing, syntax-colored HTML source, Markdown, Mermaid, Base64/Backend uploads, Yjs CRDT, and local MCP AI editing built in.'}
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="portal-btn portal-btn-primary"
              onClick={onOpenStudio}
              style={{ height: 39, padding: '0 18px', fontSize: 13.5 }}
            >
              {isTR ? 'Tam Ekran Studio' : 'Launch Full Studio'}
              <ArrowRight size={14} />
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
            data-tx-kind="grid"
            data-tx-keep-style="true"
            className="portal-feature-grid"
            style={
              {
                '--tx-feature-cols': gridCols,
                '--tx-feature-gap': `${gridGap}px`,
              } as React.CSSProperties
            }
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

        {/* GEO & SEO: What Is TexidorGL? & Why Use TexidorGL? */}
        <section className="portal-section" aria-labelledby="what-why-texidorgl">
          <div
            className="portal-two-col-grid"
            style={{ '--tx-feature-gap': `${gridGap}px` } as React.CSSProperties}
          >
            <article className="portal-card" style={{ borderRadius: `${cardRadius}px` }}>
              <h2
                id="what-why-texidorgl"
                contentEditable={editMode}
                suppressContentEditableWarning
                className={editMode ? 'live-editable' : ''}
                style={{ fontSize: 19, fontWeight: 800, margin: '0 0 10px' }}
              >
                {isTR ? 'TexidorGL Ne İşe Yarar?' : 'What Does TexidorGL Do?'}
              </h2>
              <p
                contentEditable={editMode}
                suppressContentEditableWarning
                className={editMode ? 'live-editable' : ''}
                style={{ margin: '0 0 10px', fontSize: 13.5, lineHeight: 1.65, color: 'var(--uxu-text-secondary)' }}
              >
                {isTR
                  ? 'TexidorGL; web uygulamaları, CMS panelleri, bloglar ve kurumsal portallar için geliştirilmiş, klasik WYSIWYG HTML editörlerinin (TinyMCE, CKEditor, Quill) tüm alışıldık özelliklerini WebGL2 performansıyla sunan yeni nesil bir React HTML5 editörüdür.'
                  : 'TexidorGL is a next-generation React HTML5 WYSIWYG editor for web apps, CMS panels, blogs, and enterprise portals—combining every classic rich-text tool with WebGL2 speed and modern W3C CSS fidelity.'}
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.7, color: 'var(--uxu-text-secondary)' }}>
                <li>{isTR ? 'Klasik HTML editörü araçlarının tamamı: başlıklar, kalın/italik/altı çizili, listeler, tablolar, renkler, hizalama, bul/değiştir, tam ekran ve renkli HTML kaynak görünümü' : 'Complete classic HTML editor suite: headings, bold/italic/underline, lists, tables, colors, alignment, find/replace, fullscreen, and colored HTML source'}</li>
                <li>{isTR ? 'Mevcut HTML sayfalarını içe aktarıp Google Docs kolaylığında doğrudan düzenleme, grid/dizgi ayarlama ve W3C standartlarında sıfır sapmayla dışa aktarma' : 'Import existing HTML pages, edit directly like Google Docs with live grid/typography controls, and export W3C-compliant HTML5'}</li>
                <li>{isTR ? 'Gelişmiş ek modüller: çift yönlü Markdown & Mermaid diyagramları, Base64/Backend görsel yükleme, Yjs CRDT işbirliği ve yerel MCP ile AI destekli paragraf düzenleme' : 'Advanced built-in modules: bidirectional Markdown & Mermaid diagrams, Base64/Backend image upload, Yjs CRDT multiplayer, and local MCP AI editing'}</li>
              </ul>
            </article>

            <article className="portal-card" style={{ borderRadius: `${cardRadius}px` }}>
              <h2
                contentEditable={editMode}
                suppressContentEditableWarning
                className={editMode ? 'live-editable' : ''}
                style={{ fontSize: 19, fontWeight: 800, margin: '0 0 10px' }}
              >
                {isTR ? 'Neden TexidorGL Kullanılır?' : 'Why Choose TexidorGL?'}
              </h2>
              <p
                contentEditable={editMode}
                suppressContentEditableWarning
                className={editMode ? 'live-editable' : ''}
                style={{ margin: '0 0 10px', fontSize: 13.5, lineHeight: 1.65, color: 'var(--uxu-text-secondary)' }}
              >
                {isTR
                  ? 'Geleneksel contenteditable editörleri büyük belgelerde DOM darboğazına girer, web sitenizin CSS’i ile çakışır ve işbirliği/AI gibi modern özellikleri ücretli abonelik arkasına kilitler.'
                  : 'Legacy contenteditable editors hit DOM reflow bottlenecks on large documents, leak CSS into host pages, and lock real-time collaboration or AI behind paid plans.'}
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.7, color: 'var(--uxu-text-secondary)' }}>
                <li><strong>{isTR ? 'Sıfır Stil Sapması:' : 'Zero Visual Drift:'}</strong> {isTR ? '@layer texidor-content W3C CSS izolasyonu sayesinde editördeki görünüm canlı sitede birebir korunur.' : 'Scoped @layer texidor-content CSS guarantees identical rendering in editor and production.'}</li>
                <li><strong>{isTR ? '%100 MIT Açık Kaynak:' : '100% MIT Open Source:'}</strong> {isTR ? 'Yjs CRDT multiplayer, yerel MCP AI Diff, Mermaid ve Base64/Backend yükleme tamamen ücretsizdir.' : 'Yjs CRDT multiplayer, local MCP AI Diff, Mermaid, and dual image upload are all MIT free.'}</li>
                <li><strong>{isTR ? '2027 GPU Hazırlığı:' : '2027 GPU Ready:'}</strong> {isTR ? 'WebGL2 birincil motor + WebGPU WGSL backend ile yüksek FPS akıcılık.' : 'Primary WebGL2 instanced engine + optional WebGPU WGSL backend for high-FPS fluidity.'}</li>
              </ul>
            </article>
          </div>
        </section>

        {/* GEO & SEO FAQ Section */}
        <section className="portal-section portal-card" style={{ borderRadius: `${cardRadius}px` }} aria-labelledby="faq-heading">
          <h2 id="faq-heading" style={{ fontSize: 19, fontWeight: 800, margin: '0 0 12px' }}>
            {isTR ? 'Sıkça Sorulan Sorular (SSS)' : 'Frequently Asked Questions'}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5 }}>
            <details open>
              <summary style={{ fontWeight: 700, cursor: 'pointer' }}>
                {isTR ? 'TexidorGL’de düzenlediğim HTML, kendi web sitemde farklı görünür mü?' : 'Will HTML exported from TexidorGL look different on my website?'}
              </summary>
              <p style={{ margin: '6px 0 0', color: 'var(--uxu-text-secondary)', lineHeight: 1.6 }}>
                {isTR
                  ? 'Hayır. TexidorGL modern W3C CSS katmanları (@layer texidor-content) ve semantik HTML5 üretir; böylece editörde gördüğünüz tipografi, tablo ve düzen canlı sayfanızla birebir eşleşir.'
                  : 'No. TexidorGL outputs semantic HTML5 with scoped W3C @layer texidor-content CSS so typography, tables, and layout match your production page.'}
              </p>
            </details>
            <details>
              <summary style={{ fontWeight: 700, cursor: 'pointer' }}>
                {isTR ? 'Antigravity, Claude Desktop veya Cursor ile MCP bağlantısı ne kadar sürer?' : 'How fast is MCP setup with Antigravity, Claude Desktop, or Cursor?'}
              </summary>
              <p style={{ margin: '6px 0 0', color: 'var(--uxu-text-secondary)', lineHeight: 1.6 }}>
                {isTR
                  ? '1 dakikadan az. MCP ayar dosyanıza "npx -y texidorgl-mcp" satırını eklemeniz yeterlidir; ardından editörde Ctrl+K ile seçili paragrafı doğrudan yapay zekaya düzenletebilirsiniz.'
                  : 'Under 1 minute. Add "npx -y texidorgl-mcp" to your MCP config file and press Ctrl+K in the editor to stream inline diffs.'}
              </p>
            </details>
            <details>
              <summary style={{ fontWeight: 700, cursor: 'pointer' }}>
                {isTR ? 'Resim yükleme için hem Base64 hem kendi backend sunucum destekleniyor mu?' : 'Are both Base64 and custom backend image uploads supported?'}
              </summary>
              <p style={{ margin: '6px 0 0', color: 'var(--uxu-text-secondary)', lineHeight: 1.6 }}>
                {isTR
                  ? 'Evet. imageUpload prop’u üzerinden anında Base64 gömme veya Pre-Production backend endpoint’inize token/header ve ilerleme çubuğu destekli yükleme seçebilirsiniz.'
                  : 'Yes. Configure imageUpload to embed instant Base64 data URIs or upload to your pre-production backend with auth headers and progress callbacks.'}
              </p>
            </details>
          </div>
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
      <LivePageInspector
        rootRef={mainRef}
        isTR={isTR}
        editMode={editMode}
        showBgGrid={showBgGrid}
        gridCols={gridCols}
        gridGap={gridGap}
        cardRadius={cardRadius}
        onToggleEditMode={() => setEditMode((v) => !v)}
        onToggleBgGrid={() => setShowBgGrid((v) => !v)}
        onChangeGridCols={setGridCols}
        onChangeGridGap={setGridGap}
        onChangeCardRadius={setCardRadius}
        onAddCard={addFeatureCard}
        onExportHtml={exportEditedPageHtml}
        onReset={resetPageDesign}
      />
    </div>
  );
};
