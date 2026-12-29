import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  Cpu,
  FileCode2,
  GitBranch,
  Globe,
  Image as ImageIcon,
  Layers,
  Moon,
  Sparkles,
  Sun,
  Terminal,
  Users,
} from 'lucide-react';
import { TexidorEditor } from '../editor';
import { HERO_DEMO_MARKDOWN_EN, HERO_DEMO_MARKDOWN_TR } from './demoContent';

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
        ? 'Mevcut bir HTML sayfasını içe aktarıp Google Docs kolaylığında düzenleyin; @layer texidor-content ile hedef web sayfasında sıfır sapma.'
        : 'Import any full HTML page and edit like Google Docs; @layer texidor-content guarantees zero visual drift on your site.',
      topic: 'html-w3c',
    },
    {
      icon: <GitBranch size={18} />,
      title: isTR ? 'Markdown (GFM) & Mermaid' : 'Markdown (GFM) & Mermaid',
      desc: isTR
        ? 'Çift yönlü GFM Markdown desteği ve dahili canlı Mermaid Flowchart/Sequence/State diyagram editörü.'
        : 'Bidirectional GFM Markdown engine plus built-in live Mermaid Flowchart/Sequence/State diagram editor.',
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
    <div
      className={`portal-root ${isDark ? '' : 'portal-light'}`}
      style={{
        backgroundImage: isDark
          ? 'radial-gradient(ellipse 90% 50% at 50% -8%, rgba(14, 165, 233, 0.16) 0%, rgba(99, 102, 241, 0.22) 35%, rgba(6, 7, 11, 0) 80%)'
          : 'radial-gradient(ellipse 85% 48% at 50% -5%, rgba(14, 165, 233, 0.1) 0%, rgba(99, 102, 241, 0.12) 35%, rgba(250, 249, 254, 0) 85%)',
      }}
    >
      <header className="portal-header">
        <div className="portal-header-inner">
          <div className="portal-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <Layers size={20} color="#6366f1" />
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
            <button type="button" className="portal-btn" onClick={onToggleLang} aria-label="Language">
              <Globe size={14} />
              {lang.toUpperCase()}
            </button>
            <button type="button" className="portal-btn" onClick={onToggleTheme} aria-label="Theme">
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </nav>
        </div>
      </header>

      <main className="portal-container">
        <section style={{ textAlign: 'center', maxWidth: 820, margin: '0 auto 36px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '5px 12px',
              borderRadius: 999,
              border: '1px solid rgba(99, 102, 241, 0.35)',
              background: 'rgba(99, 102, 241, 0.12)',
              fontSize: 12,
              fontWeight: 700,
              color: isDark ? '#a5b4fc' : '#4f46e5',
              marginBottom: 16,
            }}
          >
            <Sparkles size={13} />
            {isTR
              ? '2027 Standartlarında WebGL2 / WebGPU HTML + Markdown + Mermaid Editörü'
              : '2027-Ready WebGL2 / WebGPU HTML + Markdown + Mermaid Editor'}
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.1rem, 4.6vw, 3.5rem)',
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
              margin: '0 0 16px',
            }}
          >
            {isTR
              ? 'Google Docs Kolaylığında, WebGL2 Hızında Modern HTML Editörü'
              : 'Modern HTML Editor with Google Docs Ease & WebGL2 Speed'}
          </h1>

          <p
            style={{
              fontSize: 16.5,
              lineHeight: 1.65,
              color: isDark ? '#94a3b8' : '#475569',
              margin: '0 0 24px',
            }}
          >
            {isTR
              ? 'W3C CSS uyumluluğu, çift yönlü Markdown & Mermaid flowchart editörü, Base64/Backend resim yükleme, Yjs CRDT işbirliği ve seçili paragrafı yerel MCP ile düzenleme gücü tek bir React paketinde.'
              : 'W3C CSS fidelity, bidirectional Markdown & Mermaid flowchart editing, Base64/Backend image upload, Yjs CRDT multiplayer, and local MCP prompt editing in one React package.'}
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="portal-btn portal-btn-primary"
              onClick={onOpenStudio}
              style={{ height: 42, padding: '0 20px', fontSize: 14 }}
            >
              {isTR ? 'Tam Ekran Studio' : 'Launch Full Studio'}
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="portal-btn"
              onClick={() => onOpenDocs('getting-started')}
              style={{ height: 42, padding: '0 18px', fontSize: 14 }}
            >
              <BookOpen size={15} />
              {isTR ? 'Dokümanlar & Demolar' : 'Docs & Live Demos'}
            </button>
            <button
              type="button"
              className="portal-btn"
              onClick={copyInstall}
              style={{ height: 42, fontFamily: '"JetBrains Mono", monospace', fontSize: 13 }}
            >
              <Terminal size={14} />
              npm install texidorgl
              {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
            </button>
          </div>
        </section>

        <section style={{ marginBottom: 64 }}>
          <TexidorEditor
            key={lang}
            initialMarkdown={isTR ? HERO_DEMO_MARKDOWN_TR : HERO_DEMO_MARKDOWN_EN}
            locale={lang}
            theme={isDark ? 'dark' : 'light'}
            collabRoom="texidorgl-landing-demo"
            height={540}
          />
        </section>

        <section style={{ marginBottom: 64 }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 20, letterSpacing: '-0.02em' }}>
            {isTR ? 'Öne Çıkan Yetenekler' : 'Core Capabilities'}
          </h2>
          <div className="portal-grid-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="portal-card"
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 10 }}
                onClick={() => onOpenDocs(f.topic)}
              >
                <div style={{ color: '#6366f1' }}>{f.icon}</div>
                <strong style={{ fontSize: 16 }}>{f.title}</strong>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: isDark ? '#94a3b8' : '#475569' }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="portal-card" style={{ marginBottom: 48, overflowX: 'auto' }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginTop: 0 }}>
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
                <td>✅ {isTR ? 'Hepsi Bir Arada' : 'All-in-One'}</td>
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
            padding: '24px 0',
            fontSize: 13,
            color: isDark ? '#64748b' : '#64748b',
            borderTop: '1px solid rgba(148, 163, 184, 0.14)',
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
