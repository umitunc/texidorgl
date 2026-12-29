import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Cpu,
  FileCode2,
  GitBranch,
  Globe,
  Image as ImageIcon,
  Layers,
  Moon,
  Rocket,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { TexidorEditor } from '../editor';
import { SAMPLE_FULL_HTML_PAGE } from './demoContent';

export type DocsTopicId =
  | 'getting-started'
  | 'webgl2-engine'
  | 'html-w3c'
  | 'markdown-mermaid'
  | 'image-upload'
  | 'mcp-ai'
  | 'collaboration'
  | 'i18n-css';

export interface DocsPortalProps {
  topic: DocsTopicId;
  isDark: boolean;
  lang: 'tr' | 'en';
  onSelectTopic: (topic: DocsTopicId) => void;
  onGoHome: () => void;
  onOpenStudio: () => void;
  onToggleTheme: () => void;
  onToggleLang: () => void;
}

const CodeSnippet: React.FC<{ code: string }> = ({ code }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div className="docs-code-box" style={{ marginBottom: 24 }}>
      <button
        type="button"
        className="tx-mini-btn"
        style={{ position: 'absolute', top: 10, right: 10 }}
        onClick={() => {
          navigator.clipboard?.writeText(code).catch(() => {});
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }}
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>
      <pre style={{ margin: 0 }}>{code}</pre>
    </div>
  );
};

export const DocsPortal: React.FC<DocsPortalProps> = ({
  topic,
  isDark,
  lang,
  onSelectTopic,
  onGoHome,
  onOpenStudio,
  onToggleTheme,
  onToggleLang,
}) => {
  const isTR = lang === 'tr';

  const navGroups: Array<{
    label: string;
    items: Array<{ id: DocsTopicId; label: string; icon: React.ReactNode }>;
  }> = [
    {
      label: isTR ? 'Başlangıç' : 'Getting Started',
      items: [
        { id: 'getting-started', label: isTR ? 'Kurulum & Hızlı Başlangıç' : 'Installation & Quickstart', icon: <Rocket size={15} /> },
        { id: 'webgl2-engine', label: isTR ? 'WebGL2 & WebGPU Motoru' : 'WebGL2 & WebGPU Engine', icon: <Cpu size={15} /> },
      ],
    },
    {
      label: isTR ? 'Editör Modülleri' : 'Editor Modules',
      items: [
        { id: 'html-w3c', label: isTR ? 'W3C HTML5 & Sayfa Düzenleme' : 'W3C HTML5 & Page Editing', icon: <FileCode2 size={15} /> },
        { id: 'markdown-mermaid', label: isTR ? 'Markdown & Mermaid Flowchart' : 'Markdown & Mermaid Flowchart', icon: <GitBranch size={15} /> },
        { id: 'image-upload', label: isTR ? 'Resim Yükleme (Base64/Backend)' : 'Image Upload (Base64/Backend)', icon: <ImageIcon size={15} /> },
      ],
    },
    {
      label: isTR ? '2027 Ekosistemi' : '2027 Ecosystem',
      items: [
        { id: 'mcp-ai', label: isTR ? 'Yerel MCP & AI Prompt Diff' : 'Local MCP & AI Prompt Diff', icon: <Sparkles size={15} /> },
        { id: 'collaboration', label: isTR ? 'CRDT Çoklu Çalışma & SDK' : 'CRDT Collab & Plugin SDK', icon: <Users size={15} /> },
        { id: 'i18n-css', label: isTR ? 'i18n & Modern W3C CSS' : 'i18n & Modern W3C CSS', icon: <Globe size={15} /> },
      ],
    },
  ];

  return (
    <div className={`portal-root ${isDark ? '' : 'portal-light'}`}>
      <header className="portal-header">
        <div className="portal-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button type="button" className="portal-btn" onClick={onGoHome}>
              <ArrowLeft size={14} />
              {isTR ? 'Ana Sayfa' : 'Home'}
            </button>
            <div className="portal-brand" onClick={onGoHome}>
              <Layers size={18} color="#6366f1" />
              <span>TexidorGL Docs</span>
            </div>
          </div>

          <div className="portal-nav">
            <button type="button" className="portal-btn portal-btn-primary" onClick={onOpenStudio}>
              Studio
            </button>
            <button type="button" className="portal-btn" onClick={onToggleLang}>
              <Globe size={14} />
              {lang.toUpperCase()}
            </button>
            <button type="button" className="portal-btn" onClick={onToggleTheme}>
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>
      </header>

      <div className="docs-shell">
        <aside className="docs-sidebar">
          {navGroups.map((group) => (
            <div key={group.label} className="docs-nav-group">
              <div className="docs-nav-label">{group.label}</div>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`docs-nav-item ${topic === item.id ? 'active' : ''}`}
                  onClick={() => onSelectTopic(item.id)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </aside>

        <article className="docs-article">
          {topic === 'getting-started' && (
            <>
              <h1 style={{ marginTop: 0 }}>{isTR ? 'Kurulum & Hızlı Başlangıç' : 'Installation & Quickstart'}</h1>
              <p style={{ color: '#94a3b8', lineHeight: 1.7 }}>
                {isTR
                  ? 'TexidorGL paketini kurup React uygulamanıza saniyeler içinde WebGL2 hızlandırmalı HTML, Markdown ve Mermaid editörü ekleyin.'
                  : 'Install TexidorGL and embed a WebGL2-accelerated HTML, Markdown, and Mermaid editor in your React app in seconds.'}
              </p>
              <CodeSnippet code={`npm install texidorgl`} />
              <CodeSnippet
                code={`import { TexidorEditor } from 'texidorgl';
import 'texidorgl/styles';

export function App() {
  return (
    <TexidorEditor
      locale="tr"
      theme="dark"
      preferredBackend="webgl2"
      initialMarkdown="# Merhaba TexidorGL\\n\\nW3C uyumlu içerik yazın."
      onChange={({ html, markdown }) => console.log({ html, markdown })}
    />
  );
}`}
              />
              <h3>{isTR ? 'Canlı Demo' : 'Live Demo'}</h3>
              <TexidorEditor
                locale={lang}
                theme={isDark ? 'dark' : 'light'}
                height={360}
                initialMarkdown={
                  isTR
                    ? '# Hızlı Başlangıç Demosu\n\nBu alanı doğrudan düzenleyebilir, `/` yazarak blok ekleyebilir veya üst menüden mod değiştirebilirsiniz.'
                    : '# Quickstart Demo\n\nEdit directly, type `/` to insert blocks, or switch modes from the toolbar.'
                }
              />
            </>
          )}

          {topic === 'webgl2-engine' && (
            <>
              <h1 style={{ marginTop: 0 }}>{isTR ? 'WebGL2 & WebGPU Render Motoru' : 'WebGL2 & WebGPU Render Engine'}</h1>
              <p style={{ color: '#94a3b8', lineHeight: 1.7 }}>
                {isTR
                  ? 'TexidorGL birincil olarak WebGL2 instanced quad shader pipeline’ı ve dinamik HiDPI Glyph Texture Atlas kullanır. Durum çubuğundaki motor düğmesi ile destekleyen tarayıcılarda WebGPU backend’ine anında geçiş yapılabilir.'
                  : 'TexidorGL runs on a WebGL2 instanced quad shader pipeline with a dynamic HiDPI Glyph Texture Atlas, and supports instant switching to the WebGPU backend.'}
              </p>
              <CodeSnippet
                code={`<TexidorEditor
  defaultMode="webgl"
  preferredBackend="webgl2" // veya 'webgpu'
  height={420}
/>`}
              />
              <TexidorEditor
                locale={lang}
                theme={isDark ? 'dark' : 'light'}
                defaultMode="webgl"
                height={400}
                initialMarkdown={
                  isTR
                    ? '# WebGL2 Canlı Tuval\n\nBu metin doğrudan WebGL2 GPU instanced quad pipeline ile çizilmektedir. Sağ üstteki HUD üzerinden FPS, glyph sayısı ve draw call metriğini canlı izleyebilirsiniz.\n\nFare tekerleği ile akıcı kaydırma ve blok tıklama (hit-test) desteklenir.'
                    : '# Live WebGL2 Canvas\n\nThis text is rendered directly through the WebGL2 instanced quad pipeline. Monitor live FPS, glyph count, and draw calls in the top-right HUD.'
                }
              />
            </>
          )}

          {topic === 'html-w3c' && (
            <>
              <h1 style={{ marginTop: 0 }}>{isTR ? 'W3C HTML5 & Tam Sayfa Düzenleme' : 'W3C HTML5 & Full Page Editing'}</h1>
              <p style={{ color: '#94a3b8', lineHeight: 1.7 }}>
                {isTR
                  ? 'Herhangi bir HTML sayfasını initialHtml ile verin veya araç çubuğundaki HTML düğmesinden içe aktarın. TexidorGL, @layer texidor-content W3C CSS katmanı ile sayfanın stillerini bozmadan Google Docs kolaylığında düzenleme sunar.'
                  : 'Pass any HTML page via initialHtml or import it from the toolbar. TexidorGL preserves semantic structure and scoped W3C CSS layers so exported HTML looks identical on your site.'}
              </p>
              <TexidorEditor
                locale={lang}
                theme={isDark ? 'dark' : 'light'}
                initialHtml={SAMPLE_FULL_HTML_PAGE}
                height={420}
              />
            </>
          )}

          {topic === 'markdown-mermaid' && (
            <>
              <h1 style={{ marginTop: 0 }}>{isTR ? 'Markdown (GFM) & Mermaid Flowchart' : 'Markdown (GFM) & Mermaid Flowchart'}</h1>
              <p style={{ color: '#94a3b8', lineHeight: 1.7 }}>
                {isTR
                  ? 'Bölünmüş (Split) modda solda görsel düzenleme yaparken sağda GFM Markdown’ı anlık güncelleyin; Mermaid bloklarında kodu düzenleyip canlı akış diyagramını izleyin.'
                  : 'Edit visually on the left while syncing GFM Markdown live on the right, and customize interactive Mermaid flowcharts inline.'}
              </p>
              <TexidorEditor
                locale={lang}
                theme={isDark ? 'dark' : 'light'}
                defaultMode="split"
                height={460}
                initialMarkdown={`## Mermaid Flowchart Demosu\n\n\`\`\`mermaid\nflowchart TD\n    Start["HTML / MD"] --> Parse["TexidorGL Parser"]\n    Parse --> Render["WebGL2 + W3C View"]\n    Render --> Publish["NPM & Web"]\n\`\`\`\n\n- **Kalın**, *italik*, \`satır içi kod\` ve tablolar tam desteklenir.`}
              />
            </>
          )}

          {topic === 'image-upload' && (
            <>
              <h1 style={{ marginTop: 0 }}>{isTR ? 'Resim Yükleme (Base64 & Pre-Production Backend)' : 'Image Upload (Base64 & Pre-Production Backend)'}</h1>
              <p style={{ color: '#94a3b8', lineHeight: 1.7 }}>
                {isTR
                  ? 'Araç çubuğundaki Görsel Yükle butonuna tıklayın: Base64 ile anında belgeye gömebilir veya Pre-Production backend endpoint’inize multipart yükleme yapabilirsiniz.'
                  : 'Click Upload Image in the toolbar to embed instantly as Base64 or upload to your pre-production backend endpoint with progress tracking.'}
              </p>
              <CodeSnippet
                code={`<TexidorEditor
  imageUpload={{
    mode: 'backend', // veya 'base64'
    endpoint: 'https://preprod.yourdomain.com/api/uploads',
    headers: { Authorization: 'Bearer <token>' },
    parseResponse: (res: any) => res.data.cdnUrl,
  }}
/>`}
              />
              <TexidorEditor
                locale={lang}
                theme={isDark ? 'dark' : 'light'}
                height={340}
                imageUpload={{ mode: 'base64' }}
                initialMarkdown={
                  isTR
                    ? '### Görsel Yükleme Demosu\n\nÜst araç çubuğundaki **Görsel** simgesine tıklayıp Base64 veya Backend modunu test edin.'
                    : '### Image Upload Demo\n\nClick the **Image** button in the toolbar to test Base64 or Backend upload mode.'
                }
              />
            </>
          )}

          {topic === 'mcp-ai' && (
            <>
              <h1 style={{ marginTop: 0 }}>{isTR ? 'Yerel MCP & AI Prompt ile Paragraf Düzenleme' : 'Local MCP & AI Prompt Editing'}</h1>
              <p style={{ color: '#94a3b8', lineHeight: 1.7 }}>
                {isTR
                  ? 'Bir paragrafa tıklayıp Ctrl+K (veya MCP Prompt) ile niyetinizi yazın ("daha resmi yap", "özetle", "genişlet"). Yerel MCP sunucusunu başlatmak için:'
                  : 'Focus any paragraph and press Ctrl+K (or click MCP Prompt) to describe your intent. Start the bundled local MCP server with:'}
              </p>
              <CodeSnippet code={`npx texidorgl-mcp\n# Local HTTP Bridge: http://127.0.0.1:4317\n# Stdio MCP Tools: get_document, get_selection, propose_edit_diff, insert_mermaid`} />
              <TexidorEditor
                locale={lang}
                theme={isDark ? 'dark' : 'light'}
                height={380}
                initialMarkdown={
                  isTR
                    ? '### MCP Canlı Diff Demosu\n\nBu paragrafa tıklayın ve üstteki **MCP Prompt** butonuna basıp "daha resmi yap" veya "özetle" yazarak canlı diff kabul/reddet akışını deneyin.'
                    : '### Live MCP Diff Demo\n\nClick this paragraph, press **MCP Prompt** above, and type "summarize" or "formalize" to try the inline Accept/Reject diff flow.'
                }
              />
            </>
          )}

          {topic === 'collaboration' && (
            <>
              <h1 style={{ marginTop: 0 }}>{isTR ? 'Yjs CRDT Çoklu Çalışma & Plugin SDK' : 'Yjs CRDT Collaboration & Plugin SDK'}</h1>
              <p style={{ color: '#94a3b8', lineHeight: 1.7 }}>
                {isTR
                  ? 'Aynı tarayıcıda bu sayfayı ikinci bir sekmede açıp aşağıdaki editöre yazın — Yjs CRDT + BroadcastChannel sayesinde değişiklikler anlık senkronize olur. Üretim için collabWsUrl eklemeniz yeterlidir.'
                  : 'Open this page in a second browser tab and type below — Yjs CRDT + BroadcastChannel syncs edits and peer presence instantly. Add collabWsUrl for production multiplayer.'}
              </p>
              <CodeSnippet
                code={`<TexidorEditor
  collabRoom="team-doc-42"
  collabUserName="Ümit"
  collabWsUrl="wss://collab.yourdomain.com"
  plugins={[{
    name: 'timestamp-plugin',
    toolbarItems: [{ id: 'ts', label: '+ Tarih', onClick: () => {} }]
  }]}
/>`}
              />
              <TexidorEditor
                locale={lang}
                theme={isDark ? 'dark' : 'light'}
                collabRoom="texidorgl-docs-sync-room"
                height={360}
                initialMarkdown={
                  isTR
                    ? '### Canlı CRDT Odası (`texidorgl-docs-sync-room`)\n\nBu sayfayı ikinci bir sekmede açıp buraya yazın; canlı senkronizasyonu anında görün!'
                    : '### Live CRDT Room (`texidorgl-docs-sync-room`)\n\nOpen this page in a second tab and type here to watch real-time Yjs CRDT sync!'
                }
              />
            </>
          )}

          {topic === 'i18n-css' && (
            <>
              <h1 style={{ marginTop: 0 }}>{isTR ? 'Çoklu Dil (i18n) & Modern W3C CSS' : 'i18n & Modern W3C CSS'}</h1>
              <p style={{ color: '#94a3b8', lineHeight: 1.7 }}>
                {isTR
                  ? 'TexidorGL yerleşik Türkçe (tr) ve İngilizce (en) desteğiyle gelir. registerLocale ile yeni diller ekleyebilir, @layer texidor-content katmanıyla kendi CSS tasarım sisteminizi çakışmasız entegre edebilirsiniz.'
                  : 'TexidorGL ships with Turkish (tr) and English (en) locales. Register custom languages via registerLocale and override @layer texidor-content cleanly.'}
              </p>
              <CodeSnippet
                code={`import { registerLocale, TexidorEditor } from 'texidorgl';

registerLocale('de', {
  modeWysiwyg: 'Visuell (W3C)',
  mcpPrompt: 'Mit MCP bearbeiten',
});

<TexidorEditor locale="de" theme="light" />`}
              />
            </>
          )}
        </article>
      </div>
    </div>
  );
};
