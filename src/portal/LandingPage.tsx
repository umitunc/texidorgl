import React, { useState } from 'react';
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
  Sparkles,
  Sun,
  Terminal,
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

export const LandingPage: React.FC<LandingPageProps> = ({
  isDark,
  lang,
  onOpenDocs,
  onOpenStudio,
  onToggleTheme,
  onToggleLang,
}) => {
  const isTR = lang === 'tr';
  const [copied, setCopied] = useState(false);

  const copyInstall = () => {
    navigator.clipboard?.writeText('npm install texidorgl').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const features = [
    {
      icon: <Cpu size={18} />,
      title: isTR ? 'WebGL2 Birincil + WebGPU' : 'WebGL2 Primary + WebGPU',
      desc: isTR
        ? 'Instanced Glyph Texture Atlas, 60–120 FPS akıcı viewport, tek draw call metin çizimi ve opsiyonel WebGPU WGSL backend.'
        : 'Instanced Glyph Texture Atlas, 60–120 FPS smooth viewport, single-draw-call text quads, and optional WebGPU WGSL backend.',
      topic: 'webgl2-engine',
    },
    {
      icon: <FileCode2 size={18} />,
      title: isTR ? 'W3C HTML5 & Google Docs Deneyimi' : 'W3C HTML5 & Google Docs UX',
      desc: isTR
        ? 'Mevcut HTML sayfasını içe aktarıp Google Docs kolaylığında düzenleyin; @layer texidor-content ile hedef sayfada sıfır sapma.'
        : 'Import any full HTML page and edit like Google Docs; @layer texidor-content guarantees zero visual drift on your site.',
      topic: 'html-w3c',
    },
    {
      icon: <GitBranch size={18} />,
      title: isTR ? 'Renkli Kod, Markdown & Mermaid' : 'Colored Code, Markdown & Mermaid',
      desc: isTR
        ? 'Sözdizimi renklendirmeli HTML/Markdown/Kod editörü, tam ekran modu ve canlı Mermaid Flowchart diyagramları.'
        : 'Syntax-highlighted HTML/Markdown/Code editor, fullscreen mode, and live interactive Mermaid flowcharts.',
      topic: 'markdown-mermaid',
    },
    {
      icon: <Sparkles size={18} />,
      title: isTR ? 'Yerel MCP & AI Prompt (Ctrl+K)' : 'Local MCP & AI Prompt (Ctrl+K)',
      desc: isTR
        ? 'Paragrafı seçip niyetinizi yazın; yerel MCP sunucusu üzerinden streaming satır içi Diff (Kabul/Reddet) ile düzenleyin.'
        : 'Select any paragraph and type your intent; stream inline visual Diffs (Accept/Reject) via the local MCP server.',
      topic: 'mcp-ai',
    },
    {
      icon: <ImageIcon size={18} />,
      title: isTR ? 'Base64 & Backend Resim Yükleme' : 'Base64 & Backend Image Upload',
      desc: isTR
        ? 'Tek tıkla Base64 gömme veya Pre-Production backend endpoint’ine ilerleme çubuklu multipart/presigned yükleme.'
        : 'Choose instant Base64 embedding or pre-production backend upload with progress, auth headers, and custom parsers.',
      topic: 'image-upload',
    },
    {
      icon: <Users size={18} />,
      title: isTR ? 'Yjs CRDT Çoklu Çalışma & SDK' : 'Yjs CRDT Collab & Plugin SDK',
      desc: isTR
        ? 'BroadcastChannel + WebSocket ile eşzamanlı düzenleme, uzaktan kullanıcı imleçleri ve genişletilebilir Plugin SDK.'
        : 'Real-time multi-tab & WebSocket collaboration with live peer cursors and an extensible TypeScript Plugin SDK.',
      topic: 'collaboration',
    },
  ];

  return (
    <div className={`portal-root portal-grid-bg ${isDark ? '' : 'portal-light'}`}>
      <header className="portal-header">
        <div className="portal-header-inner">
          <div className="portal-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <TexidorGLLogo size={30} />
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

      <main className="portal-container">
        <section className="portal-section" style={{ textAlign: 'center', maxWidth: 800, margin: '0 auto 24px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: '4px 11px',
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
            style={{
              fontSize: 'clamp(1.95rem, 4.2vw, 3.1rem)',
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              margin: '0 0 12px',
            }}
          >
            {isTR
              ? 'Google Docs Kolaylığında, WebGL2 Hızında Modern HTML Editörü'
              : 'Modern HTML Editor with Google Docs Ease & WebGL2 Speed'}
          </h1>

          <p
            style={{
              fontSize: 15.5,
              lineHeight: 1.6,
              color: 'var(--uxu-text-secondary)',
              margin: '0 0 18px',
            }}
          >
            {isTR
              ? 'W3C CSS uyumluluğu, renkli kod & çift yönlü Markdown + Mermaid editörü, Base64/Backend resim yükleme, Yjs CRDT işbirliği ve yerel MCP prompt düzenleme tek React paketinde.'
              : 'W3C CSS fidelity, syntax-colored HTML/Markdown & Mermaid editing, Base64/Backend upload, Yjs CRDT multiplayer, and local MCP prompt editing in one React package.'}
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
              onClick={() => onOpenDocs('getting-started')}
              style={{ height: 39, padding: '0 16px', fontSize: 13.5 }}
            >
              <BookOpen size={14} />
              {isTR ? 'Dokümanlar & Demolar' : 'Docs & Live Demos'}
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

        <section className="portal-section">
          <TexidorEditor
            key={lang}
            initialMarkdown={isTR ? HERO_DEMO_MARKDOWN_TR : HERO_DEMO_MARKDOWN_EN}
            locale={lang}
            theme={isDark ? 'dark' : 'light'}
            collabRoom="texidorgl-landing-demo"
            height={520}
          />
        </section>

        <section className="portal-section">
          <h2 style={{ fontSize: 23, fontWeight: 800, margin: '0 0 14px', letterSpacing: '-0.02em' }}>
            {isTR ? 'Öne Çıkan Yetenekler' : 'Core Capabilities'}
          </h2>
          <div className="portal-grid-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="portal-card portal-card-hover"
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 8 }}
                onClick={() => onOpenDocs(f.topic)}
              >
                <div style={{ color: 'var(--uxu-primary)' }}>{f.icon}</div>
                <strong style={{ fontSize: 15 }}>{f.title}</strong>
                <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--uxu-text-secondary)' }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="portal-section portal-card" style={{ overflowX: 'auto' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: '0 0 10px' }}>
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
                <td>✅ {isTR ? 'Yerleşik' : 'Built-in'}</td>
                <td>❌ DOM</td>
                <td>❌ DOM</td>
                <td>❌ DOM</td>
              </tr>
              <tr>
                <td>HTML + Markdown + Mermaid</td>
                <td>✅ {isTR ? 'Renkli & Canlı' : 'Colored & Live'}</td>
                <td>⚠️ {isTR ? 'Eklenti' : 'Plugins'}</td>
                <td>⚠️ {isTR ? 'Özel Kod' : 'Custom'}</td>
                <td>⚠️ {isTR ? 'Eklenti' : 'Plugins'}</td>
              </tr>
              <tr>
                <td>{isTR ? 'Yerel MCP & AI Diff' : 'Local MCP & AI Diff'}</td>
                <td>✅ MIT {isTR ? 'Ücretsiz' : 'Free'}</td>
                <td>💳 {isTR ? 'Ücretli' : 'Paid'}</td>
                <td>❌</td>
                <td>⚠️</td>
              </tr>
              <tr>
                <td>Base64 + Pre-Prod Upload</td>
                <td>✅ {isTR ? 'Çift Mod' : 'Dual Mode'}</td>
                <td>⚠️ {isTR ? 'Özel' : 'Custom'}</td>
                <td>⚠️ {isTR ? 'Özel' : 'Custom'}</td>
                <td>⚠️ {isTR ? 'Özel' : 'Custom'}</td>
              </tr>
              <tr>
                <td>Yjs CRDT Multiplayer</td>
                <td>✅ MIT {isTR ? 'Ücretsiz' : 'Free'}</td>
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
            padding: '18px 0 6px',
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
