import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Cpu,
  ExternalLink,
  FileCode2,
  GitBranch,
  Globe,
  Image as ImageIcon,
  Menu,
  Moon,
  Pencil,
  Rocket,
  Search,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import {
  highlightSyntax,
  LiquidSlider,
  TexidorEditor,
  TexidorPageEditor,
  type EditorViewMode,
  type HighlightLang,
  type ImageUploadMode,
} from '../editor';
import { SAMPLE_FULL_HTML_PAGE } from './demoContent';
import { TexidorGLLogo } from './TexidorGLLogo';

export type DocsTopicId =
  | 'getting-started'
  | 'live-page-editor'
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

const HighlightedSnippet: React.FC<{ code: string; language?: HighlightLang }> = ({
  code,
  language = 'tsx',
}) => {
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => highlightSyntax(code, language), [code, language]);

  return (
    <div className="docs-code-box">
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
      <pre style={{ margin: 0, paddingRight: 64 }}>
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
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
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Interactive per-feature settings state
  const [demoMode, setDemoMode] = useState<EditorViewMode>('wysiwyg');
  const [demoBackend, setDemoBackend] = useState<'webgl2' | 'webgpu'>('webgl2');
  const [demoReadOnly, setDemoReadOnly] = useState(false);
  const [demoHeight, setDemoHeight] = useState(380);
  const [uploadMode, setUploadMode] = useState<ImageUploadMode>('base64');
  const [uploadEndpoint, setUploadEndpoint] = useState('https://preprod.yourdomain.com/api/uploads');
  const [mcpPort, setMcpPort] = useState('4317');
  const [mcpClient, setMcpClient] = useState<'antigravity' | 'claude' | 'cursor' | 'vscode'>('antigravity');
  const [collabRoom, setCollabRoom] = useState('texidorgl-docs-sync-room');
  const [collabUser, setCollabUser] = useState(isTR ? 'Ümit' : 'Alex');
  const [demoLocale, setDemoLocale] = useState<'tr' | 'en'>(lang);
  const [demoThemeOverride, setDemoThemeOverride] = useState<'inherit' | 'dark' | 'light'>('inherit');
  const [demoIsAdmin, setDemoIsAdmin] = useState(true);
  const [demoSaveEndpoint, setDemoSaveEndpoint] = useState('/api/pages/home');
  const [lastSavedPayload, setLastSavedPayload] = useState<string | null>(null);

  const effectiveDemoTheme = demoThemeOverride === 'inherit' ? (isDark ? 'dark' : 'light') : demoThemeOverride;

  const navGroups: Array<{
    label: string;
    items: Array<{ id: DocsTopicId; label: string; icon: React.ReactNode }>;
  }> = [
    {
      label: isTR ? 'Başlangıç' : 'Start',
      items: [
        { id: 'getting-started', label: isTR ? 'Hızlı Başlangıç' : 'Quick Start', icon: <Rocket size={14} /> },
        { id: 'live-page-editor', label: isTR ? 'Canlı Düzenle' : 'Live Edit', icon: <Pencil size={14} /> },
        { id: 'webgl2-engine', label: isTR ? 'GPU Motoru' : 'GPU Engine', icon: <Cpu size={14} /> },
      ],
    },
    {
      label: isTR ? 'Modüller' : 'Modules',
      items: [
        { id: 'html-w3c', label: 'HTML5 W3C', icon: <FileCode2 size={14} /> },
        { id: 'markdown-mermaid', label: 'Markdown Mermaid', icon: <GitBranch size={14} /> },
        { id: 'image-upload', label: isTR ? 'Görsel Yükleme' : 'Image Upload', icon: <ImageIcon size={14} /> },
      ],
    },
    {
      label: isTR ? 'Ekosistem' : 'Ecosystem',
      items: [
        { id: 'mcp-ai', label: 'MCP AI', icon: <Sparkles size={14} /> },
        { id: 'collaboration', label: 'CRDT SDK', icon: <Users size={14} /> },
        { id: 'i18n-css', label: 'i18n CSS', icon: <Globe size={14} /> },
      ],
    },
  ];

  const flatItems = navGroups.flatMap((g) => g.items);
  const currentIdx = flatItems.findIndex((i) => i.id === topic);
  const prevItem = currentIdx > 0 ? flatItems[currentIdx - 1] : null;
  const nextItem = currentIdx < flatItems.length - 1 ? flatItems[currentIdx + 1] : null;

  const filteredGroups = navGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => i.label.toLowerCase().includes(searchQuery.trim().toLowerCase())),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <div className={`portal-root ${isDark ? '' : 'portal-light'}`}>
      <header className="portal-header">
        <div className="portal-header-inner">
          <div className="portal-brand" onClick={onGoHome} title={isTR ? 'Ana Sayfa' : 'Home'}>
            <TexidorGLLogo size={28} />
            <span>TexidorGL</span>
            <span className="portal-brand-badge">Docs</span>
          </div>

          <div className="portal-nav">
            <button type="button" className="portal-btn portal-btn-primary" onClick={onOpenStudio}>
              Studio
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
            <button type="button" className="portal-btn" onClick={onToggleTheme}>
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>
      </header>

      <div className="uxu-docs-container">
        <aside className="uxu-docs-sidebar">
          <button
            type="button"
            className="uxu-docs-mobile-toggle"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-expanded={mobileNavOpen}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Menu size={15} />
              <span>{flatItems[currentIdx]?.label || (isTR ? 'Menü' : 'Menu')}</span>
            </span>
            <ChevronDown
              size={15}
              style={{
                transform: mobileNavOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.16s ease',
              }}
            />
          </button>

          <div className={`uxu-docs-sidebar-body ${mobileNavOpen ? '' : 'is-collapsed'}`}>
            <div className="uxu-docs-search-wrap">
              <Search size={14} className="uxu-docs-search-icon" />
              <input
                className="uxu-docs-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isTR ? 'Dokümanlarda ara...' : 'Search docs...'}
              />
            </div>

            {filteredGroups.map((group) => (
              <div key={group.label} className="uxu-docs-group">
                <div className="uxu-docs-group-label">{group.label}</div>
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`uxu-docs-nav-link ${topic === item.id ? 'is-active' : ''}`}
                    onClick={() => {
                      onSelectTopic(item.id);
                      setMobileNavOpen(false);
                    }}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </aside>

        <article className="uxu-docs-article">
          {topic === 'getting-started' && (
            <>
              <header className="uxu-doc-hero">
                <span className="uxu-doc-eyebrow">{isTR ? 'Başlangıç' : 'Getting Started'}</span>
                <h1 className="uxu-doc-title">{isTR ? 'Kurulum & Hızlı Başlangıç' : 'Installation & Quickstart'}</h1>
                <p className="uxu-doc-lead">
                  {isTR
                    ? 'TexidorGL paketini kurun ve aşağıdaki canlı ayar çubuğundan tema, mod, dil ve yükseklik değerlerini değiştirerek anlık test edin.'
                    : 'Install TexidorGL and configure theme, mode, locale, and height live below.'}
                </p>
              </header>

              <HighlightedSnippet code="npm install texidorgl" language="bash" />

              <div className="uxu-doc-preview">
                <div className="uxu-doc-preview-bar">
                  <span style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', color: 'var(--uxu-text-muted)' }}>
                    {isTR ? 'Canlı Ayarlanabilir Önizleme' : 'Live Configurable Preview'}
                  </span>
                </div>
                <div className="uxu-doc-config-bar">
                  <label className="uxu-doc-config-item">
                    <span>Mode:</span>
                    <select className="uxu-doc-config-select" value={demoMode} onChange={(e) => setDemoMode(e.target.value as EditorViewMode)}>
                      <option value="wysiwyg">wysiwyg</option>
                      <option value="markdown">markdown</option>
                      <option value="html">html</option>
                      <option value="split">split</option>
                      <option value="webgl">webgl</option>
                    </select>
                  </label>
                  <label className="uxu-doc-config-item">
                    <span>Theme:</span>
                    <select className="uxu-doc-config-select" value={demoThemeOverride} onChange={(e) => setDemoThemeOverride(e.target.value as 'inherit' | 'dark' | 'light')}>
                      <option value="inherit">inherit</option>
                      <option value="dark">dark</option>
                      <option value="light">light</option>
                    </select>
                  </label>
                  <LiquidSlider
                    label="Height"
                    value={demoHeight}
                    min={280}
                    max={620}
                    step={20}
                    unit="px"
                    width={96}
                    onChange={setDemoHeight}
                  />
                  <label className="uxu-doc-config-item">
                    <input type="checkbox" checked={demoReadOnly} onChange={(e) => setDemoReadOnly(e.target.checked)} />
                    <span>readOnly</span>
                  </label>
                </div>
                <div className="uxu-doc-stage">
                  <TexidorEditor
                    locale={lang}
                    theme={effectiveDemoTheme}
                    defaultMode={demoMode}
                    readOnly={demoReadOnly}
                    height={demoHeight}
                    initialMarkdown={
                      isTR
                        ? '# Hızlı Başlangıç\n\nSağ üstteki **Tam Ekran** simgesiyle editörü tüm ekrana yayabilir, **HTML / Markdown** sekmelerinde sözdizimi renklendirmeli kodu düzenleyebilirsiniz.'
                        : '# Quickstart\n\nUse the **Fullscreen** icon on the toolbar or switch to **HTML / Markdown** for syntax-highlighted editing.'
                    }
                  />
                </div>
              </div>

              <HighlightedSnippet
                language="tsx"
                code={`import { TexidorEditor } from 'texidorgl';
import 'texidorgl/styles';

export function App() {
  return (
    <TexidorEditor
      locale="${lang}"
      theme="${effectiveDemoTheme}"
      defaultMode="${demoMode}"
      readOnly={${demoReadOnly}}
      height={${demoHeight}}
      onChange={({ html, markdown }) => console.log({ html, markdown })}
    />
  );
}`}
              />
            </>
          )}

          {topic === 'live-page-editor' && (
            <>
              <header className="uxu-doc-hero">
                <span className="uxu-doc-eyebrow">{isTR ? 'CMS & Yönetici Modu' : 'CMS & Admin Mode'}</span>
                <h1 className="uxu-doc-title">{isTR ? 'Canlı Sayfa Düzenleme & Backend Kayıt' : 'Live Page Editing & Backend Sync'}</h1>
                <p className="uxu-doc-lead">
                  {isTR
                    ? 'Mevcut web sayfanızı <TexidorPageEditor enabled={isAdmin}> ile sarın: normal ziyaretçiler saf web sayfasını görürken, yönetici oturumu açıkken sağ üstte/altta yuvarlak Edit butonu belirir ve yapılan düzenlemeler doğrudan backend API’nize kaydedilir.'
                    : 'Wrap any page in <TexidorPageEditor enabled={isAdmin}>: regular visitors see zero editor UI, while admins get a floating Edit button that persists edited W3C HTML directly to your backend.'}
                </p>
              </header>

              <div className="uxu-doc-preview">
                <div className="uxu-doc-config-bar">
                  <label className="uxu-doc-config-item">
                    <input
                      type="checkbox"
                      checked={demoIsAdmin}
                      onChange={(e) => setDemoIsAdmin(e.target.checked)}
                    />
                    <strong>isAdmin ({demoIsAdmin ? (isTR ? 'Yönetici' : 'Admin') : (isTR ? 'Ziyaretçi' : 'Visitor')})</strong>
                  </label>
                  <label className="uxu-doc-config-item" style={{ flex: 1 }}>
                    <span>saveEndpoint:</span>
                    <input
                      className="uxu-doc-config-input"
                      style={{ flex: 1, minWidth: 120, width: '100%' }}
                      value={demoSaveEndpoint}
                      onChange={(e) => setDemoSaveEndpoint(e.target.value)}
                    />
                  </label>
                </div>
                <div className="uxu-doc-stage">
                  <TexidorPageEditor
                    enabled={demoIsAdmin}
                    locale={lang}
                    onSave={async ({ html, savedAt }) => {
                      setLastSavedPayload(
                        JSON.stringify(
                          { endpoint: demoSaveEndpoint, method: 'PUT', savedAt, htmlLength: html.length, htmlPreview: `${html.slice(0, 140)}...` },
                          null,
                          2
                        )
                      );
                    }}
                  >
                    <div className="portal-card" style={{ padding: 20 }}>
                      <h3 style={{ margin: '0 0 8px' }}>
                        {isTR ? 'Örnek Kurumsal Sayfa Bloğu' : 'Sample Website Section'}
                      </h3>
                      <p style={{ margin: 0, color: 'var(--uxu-text-secondary)', fontSize: 13.5, lineHeight: 1.6 }}>
                        {isTR
                          ? 'Yukarıdaki isAdmin kutusunu açıp kapatarak yönetici/ziyaretçi farkını görün. Sağ üstteki kalem ikonuna basıp bu metni değiştirin ve "Backend’e Kaydet" düğmesine tıklayın.'
                          : 'Toggle isAdmin above to compare Visitor vs Admin mode. Click the floating pencil icon, edit this text, and click "Save to Backend".'}
                      </p>
                    </div>
                  </TexidorPageEditor>
                  {lastSavedPayload && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: '#4fd1c5', marginBottom: 4 }}>
                        {isTR ? 'Backend’e Gönderilen Payload Önizlemesi:' : 'Backend Payload Preview:'}
                      </div>
                      <HighlightedSnippet language="json" code={lastSavedPayload} />
                    </div>
                  )}
                </div>
              </div>

              <h3 style={{ margin: '4px 0 0' }}>{isTR ? '1. React / Next.js Sayfanıza Ekleme' : '1. Add to Your React / Next.js Page'}</h3>
              <HighlightedSnippet
                language="tsx"
                code={`import { TexidorPageEditor } from 'texidorgl';
import 'texidorgl/styles';

export function LandingPage({ isAdmin, authToken }: { isAdmin: boolean; authToken: string }) {
  return (
    <TexidorPageEditor
      enabled={isAdmin}
      locale="${lang}"
      saveEndpoint="${demoSaveEndpoint}"
      saveMethod="PUT"
      saveHeaders={{ Authorization: \`Bearer \${authToken}\` }}
    >
      <main>
        <h1>Mevcut Web Sayfanız</h1>
        <p>Yönetici oturumu açıkken doğrudan düzenlenip kaydedilir.</p>
      </main>
    </TexidorPageEditor>
  );
}`}
              />

              <h3 style={{ margin: '4px 0 0' }}>{isTR ? '2. Backend Kayıt Ucu (Node.js / Laravel / PHP)' : '2. Backend Save Endpoint (Node.js / Laravel)'}</h3>
              <HighlightedSnippet
                language="typescript"
                code={`// Express / Next.js Route Handler (PUT ${demoSaveEndpoint})
export async function PUT(req: Request) {
  const { html, savedAt } = await req.json();
  // 1) Yetki kontrolu (isAdmin) + HTML sanitization
  // 2) Veritabanina veya CMS tablosuna kaydet
  await db.pages.upsert({ slug: 'home', html, updatedAt: new Date(savedAt) });
  return Response.json({ ok: true, savedAt });
}`}
              />
            </>
          )}

          {topic === 'webgl2-engine' && (
            <>
              <header className="uxu-doc-hero">
                <span className="uxu-doc-eyebrow">{isTR ? 'GPU Motoru' : 'GPU Engine'}</span>
                <h1 className="uxu-doc-title">{isTR ? 'WebGL2 & WebGPU Render Motoru' : 'WebGL2 & WebGPU Render Engine'}</h1>
                <p className="uxu-doc-lead">
                  {isTR
                    ? 'Birincil WebGL2 instanced quad pipeline ve opsiyonel WebGPU WGSL backend arasında canlı geçiş yapın.'
                    : 'Switch live between the primary WebGL2 instanced quad pipeline and the optional WebGPU WGSL backend.'}
                </p>
              </header>

              <div className="uxu-doc-preview">
                <div className="uxu-doc-config-bar">
                  <label className="uxu-doc-config-item">
                    <span>preferredBackend:</span>
                    <select className="uxu-doc-config-select" value={demoBackend} onChange={(e) => setDemoBackend(e.target.value as 'webgl2' | 'webgpu')}>
                      <option value="webgl2">webgl2 (Primary)</option>
                      <option value="webgpu">webgpu (Auto-fallback WebGL2)</option>
                    </select>
                  </label>
                </div>
                <div className="uxu-doc-stage">
                  <TexidorEditor
                    locale={lang}
                    theme={effectiveDemoTheme}
                    defaultMode="webgl"
                    preferredBackend={demoBackend}
                    height={390}
                    initialMarkdown={
                      isTR
                        ? '# WebGL2 Canlı Tuval\n\nInstanced Glyph Texture Atlas ile 60-120 FPS akıcı metin çizimi.\n\nSağ üstteki HUD üzerinden aktif motoru, FPS değerini, glyph sayısını ve draw call adedini izleyin.'
                        : '# Live WebGL2 Canvas\n\n60-120 FPS instanced glyph atlas rendering with live HUD telemetry.'
                    }
                  />
                </div>
              </div>

              <HighlightedSnippet
                language="tsx"
                code={`<TexidorEditor
  defaultMode="webgl"
  preferredBackend="${demoBackend}"
  height={390}
/>`}
              />
            </>
          )}

          {topic === 'html-w3c' && (
            <>
              <header className="uxu-doc-hero">
                <span className="uxu-doc-eyebrow">W3C HTML5 &amp; CSS</span>
                <h1 className="uxu-doc-title">{isTR ? 'W3C HTML5 & Tam Sayfa Düzenleme' : 'W3C HTML5 & Full Page Editing'}</h1>
                <p className="uxu-doc-lead">
                  {isTR
                    ? 'Tam bir HTML sayfasını içe aktarın, Google Docs kolaylığında düzenleyin ve renkli HTML Kaynak modunda W3C çıktısını inceleyin.'
                    : 'Import a full HTML page, edit with Google Docs ease, and inspect syntax-highlighted W3C HTML output.'}
                </p>
              </header>

              <div className="uxu-doc-preview">
                <div className="uxu-doc-config-bar">
                  <label className="uxu-doc-config-item">
                    <span>Görünüm:</span>
                    <select className="uxu-doc-config-select" value={demoMode} onChange={(e) => setDemoMode(e.target.value as EditorViewMode)}>
                      <option value="wysiwyg">Görsel (W3C)</option>
                      <option value="html">Renkli HTML Kaynak</option>
                    </select>
                  </label>
                </div>
                <div className="uxu-doc-stage">
                  <TexidorEditor
                    locale={lang}
                    theme={effectiveDemoTheme}
                    defaultMode={demoMode === 'html' ? 'html' : 'wysiwyg'}
                    initialHtml={SAMPLE_FULL_HTML_PAGE}
                    height={400}
                  />
                </div>
              </div>

              <HighlightedSnippet
                language="html"
                code={SAMPLE_FULL_HTML_PAGE}
              />
            </>
          )}

          {topic === 'markdown-mermaid' && (
            <>
              <header className="uxu-doc-hero">
                <span className="uxu-doc-eyebrow">Markdown &amp; Mermaid</span>
                <h1 className="uxu-doc-title">{isTR ? 'Renkli Markdown & Mermaid Flowchart' : 'Colored Markdown & Mermaid Flowchart'}</h1>
                <p className="uxu-doc-lead">
                  {isTR
                    ? 'Bölünmüş modda sağda sözdizimi renklendirmeli GFM Markdown yazarken solda canlı Mermaid diyagramını ve W3C çıktısını anında görün.'
                    : 'Write syntax-highlighted GFM Markdown on the right while previewing live Mermaid diagrams on the left.'}
                </p>
              </header>

              <div className="uxu-doc-preview">
                <div className="uxu-doc-stage">
                  <TexidorEditor
                    locale={lang}
                    theme={effectiveDemoTheme}
                    defaultMode="split"
                    height={440}
                    initialMarkdown={`## Mermaid Flowchart Demosu\n\n\`\`\`mermaid\nflowchart TD\n    Start["HTML / MD"] --> Parse["TexidorGL AST"]\n    Parse --> Render["WebGL2 + W3C View"]\n    Render --> Publish["NPM & Web"]\n\`\`\`\n\n- **Kalın**, *italik*, \`satır içi kod\` ve görev listeleri.`}
                  />
                </div>
              </div>
            </>
          )}

          {topic === 'image-upload' && (
            <>
              <header className="uxu-doc-hero">
                <span className="uxu-doc-eyebrow">{isTR ? 'Medya Yönetimi' : 'Media Pipeline'}</span>
                <h1 className="uxu-doc-title">{isTR ? 'Resim Yükleme (Base64 & Backend)' : 'Image Upload (Base64 & Backend)'}</h1>
                <p className="uxu-doc-lead">
                  {isTR
                    ? 'Aşağıdan Base64 veya Pre-Production Backend modunu seçin; editör içindeki Görsel Yükle modalı otomatik olarak seçtiğiniz yapılandırmayla açılır.'
                    : 'Configure Base64 or Pre-Production Backend mode below; the toolbar Image Upload modal inherits your live settings.'}
                </p>
              </header>

              <div className="uxu-doc-preview">
                <div className="uxu-doc-config-bar">
                  <label className="uxu-doc-config-item">
                    <span>mode:</span>
                    <select className="uxu-doc-config-select" value={uploadMode} onChange={(e) => setUploadMode(e.target.value as ImageUploadMode)}>
                      <option value="base64">base64</option>
                      <option value="backend">backend (pre-production)</option>
                    </select>
                  </label>
                  {uploadMode === 'backend' && (
                    <label className="uxu-doc-config-item" style={{ flex: 1 }}>
                      <span>endpoint:</span>
                      <input
                        className="uxu-doc-config-input"
                        style={{ flex: 1, minWidth: 140, width: '100%' }}
                        value={uploadEndpoint}
                        onChange={(e) => setUploadEndpoint(e.target.value)}
                      />
                    </label>
                  )}
                </div>
                <div className="uxu-doc-stage">
                  <TexidorEditor
                    locale={lang}
                    theme={effectiveDemoTheme}
                    height={320}
                    imageUpload={{ mode: uploadMode, endpoint: uploadEndpoint }}
                    initialMarkdown={
                      isTR
                        ? '### Görsel Yükleme Demosu\n\nAraç çubuğundaki **Görsel** butonuna tıklayarak seçili modu (`' + uploadMode + '`) hemen test edin.'
                        : '### Image Upload Demo\n\nClick the **Image** button in the toolbar to test `' + uploadMode + '` mode.'
                    }
                  />
                </div>
              </div>

              <HighlightedSnippet
                language="tsx"
                code={`<TexidorEditor
  imageUpload={{
    mode: '${uploadMode}',${uploadMode === 'backend' ? `\n    endpoint: '${uploadEndpoint}',\n    headers: { Authorization: 'Bearer <token>' },\n    parseResponse: (res: any) => res.data.cdnUrl,` : ''}
  }}
/>`}
              />
            </>
          )}

          {topic === 'mcp-ai' && (
            <>
              <header className="uxu-doc-hero">
                <span className="uxu-doc-eyebrow">Model Context Protocol (MCP)</span>
                <h1 className="uxu-doc-title">{isTR ? 'Antigravity, Claude & Cursor ile Tek Tık MCP' : '1-Click MCP for Antigravity, Claude & Cursor'}</h1>
                <p className="uxu-doc-lead">
                  {isTR
                    ? 'Karmaşık kurulum yok: 3 adımda yerel MCP sunucusunu bağlayın, editörde bir paragrafı seçip Ctrl+K ile niyetinizi yazın ve satır içi Diff onayıyla düzenleyin.'
                    : 'Zero complex setup: connect your AI coding assistant in 3 steps, select a paragraph, press Ctrl+K, and accept inline visual diffs.'}
                </p>
              </header>

              <div className="mcp-steps-grid">
                <div className="mcp-step-card">
                  <strong style={{ color: 'var(--uxu-primary)', fontSize: 13 }}>1. {isTR ? 'Aracını Seç & Kopyala' : 'Pick Tool & Copy'}</strong>
                  <span style={{ fontSize: 12.5, color: 'var(--uxu-text-secondary)' }}>
                    {isTR ? 'Aşağıdan Antigravity, Claude, Cursor veya VS Code sekmesini seçip JSON ayarını kopyalayın.' : 'Choose Antigravity, Claude, Cursor, or VS Code below and copy the 5-line JSON.'}
                  </span>
                </div>
                <div className="mcp-step-card">
                  <strong style={{ color: 'var(--uxu-primary)', fontSize: 13 }}>2. {isTR ? 'Ayar Dosyasına Yapıştır' : 'Paste into Config'}</strong>
                  <span style={{ fontSize: 12.5, color: 'var(--uxu-text-secondary)' }}>
                    {isTR ? 'Yapay zeka aracınız `npx texidorgl-mcp` sunucusunu otomatik olarak başlatır.' : 'Your AI client launches `npx texidorgl-mcp` automatically in the background.'}
                  </span>
                </div>
                <div className="mcp-step-card">
                  <strong style={{ color: 'var(--uxu-primary)', fontSize: 13 }}>3. {isTR ? 'Paragraf Seç + Ctrl+K' : 'Select + Ctrl+K'}</strong>
                  <span style={{ fontSize: 12.5, color: 'var(--uxu-text-secondary)' }}>
                    {isTR ? 'Niyetinizi yazın ("özetle", "resmileştir", "Mermaid ekle") ve Diff’i tek tıkla kabul edin.' : 'Type your intent ("summarize", "formalize", "add Mermaid") and accept the diff.'}
                  </span>
                </div>
              </div>

              <div className="uxu-doc-preview">
                <div className="uxu-doc-preview-bar">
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
                        className={`mcp-tool-tab ${mcpClient === tab.id ? 'is-active' : ''}`}
                        onClick={() => setMcpClient(tab.id)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <span style={{ fontSize: 11.5, color: 'var(--uxu-text-muted)' }}>
                    {mcpClient === 'antigravity' && '~/.gemini/antigravity/mcp_config.json'}
                    {mcpClient === 'claude' && 'claude_desktop_config.json'}
                    {mcpClient === 'cursor' && '.cursor/mcp.json'}
                    {mcpClient === 'vscode' && '.vscode/mcp.json'}
                  </span>
                </div>

                <div style={{ padding: 14 }}>
                  <HighlightedSnippet
                    language="json"
                    code={
                      mcpClient === 'vscode'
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
}`
                    }
                  />
                </div>
              </div>

              <div className="uxu-doc-preview">
                <div className="uxu-doc-config-bar">
                  <label className="uxu-doc-config-item">
                    <span>MCP Port:</span>
                    <input
                      className="uxu-doc-config-input"
                      style={{ width: 80 }}
                      value={mcpPort}
                      onChange={(e) => setMcpPort(e.target.value)}
                    />
                  </label>
                  <span style={{ color: 'var(--uxu-text-muted)' }}>
                    <code>npx -y -p texidorgl texidorgl-mcp</code> → <code>http://127.0.0.1:{mcpPort}</code>
                  </span>
                </div>
                <div className="uxu-doc-stage">
                  <TexidorEditor
                    locale={lang}
                    theme={effectiveDemoTheme}
                    mcp={{ endpoint: `http://127.0.0.1:${mcpPort}` }}
                    height={320}
                    initialMarkdown={
                      isTR
                        ? '### Canlı MCP Diff Demosu\n\nBu paragrafa tıklayın ve üstteki **MCP Prompt** (veya `Ctrl+K`) ile *"daha resmi yap"*, *"özetle"* veya *"genişlet"* yazarak streaming diff deneyimini test edin.'
                        : '### Live MCP Diff Demo\n\nFocus this paragraph, press **MCP Prompt** (`Ctrl+K`), and type *"summarize"* or *"formalize"* to test the inline diff.'
                    }
                  />
                </div>
              </div>

              <div className="portal-card" style={{ padding: 0, overflowX: 'auto' }}>
                <table className="docs-table">
                  <thead>
                    <tr>
                      <th>{isTR ? 'MCP Aracı' : 'MCP Tool'}</th>
                      <th>{isTR ? 'Ne Yapar?' : 'What It Does'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><code>get_document</code></td>
                      <td>{isTR ? 'Açık belgenin tüm başlık, paragraf, tablo ve Mermaid bloklarını okur.' : 'Reads all headings, paragraphs, tables, and Mermaid blocks.'}</td>
                    </tr>
                    <tr>
                      <td><code>get_selection</code></td>
                      <td>{isTR ? 'Kullanıcının o an seçtiği paragrafı ve metni okur.' : 'Reads the currently selected block and text.'}</td>
                    </tr>
                    <tr>
                      <td><code>propose_edit_diff</code></td>
                      <td>{isTR ? 'Seçili paragraf için Kabul/Reddet onaylı satır içi Diff önerir.' : 'Proposes an inline Accept/Reject diff for the selected paragraph.'}</td>
                    </tr>
                    <tr>
                      <td><code>insert_mermaid</code></td>
                      <td>{isTR ? 'Belgeye doğrudan canlı Mermaid diyagramı ekler.' : 'Inserts a live Mermaid flowchart directly into the document.'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          )}

          {topic === 'collaboration' && (
            <>
              <header className="uxu-doc-hero">
                <span className="uxu-doc-eyebrow">Yjs CRDT &amp; Plugin SDK</span>
                <h1 className="uxu-doc-title">{isTR ? 'CRDT Çoklu Çalışma & Plugin SDK' : 'CRDT Collaboration & Plugin SDK'}</h1>
                <p className="uxu-doc-lead">
                  {isTR
                    ? 'Oda adını ve kullanıcı adınızı aşağıdan ayarlayın, ardından bu sayfayı ikinci sekmede açıp anlık senkronizasyonu test edin.'
                    : 'Configure room ID and display name below, then open a second tab to experience real-time Yjs CRDT sync.'}
                </p>
              </header>

              <div className="uxu-doc-preview">
                <div className="uxu-doc-config-bar">
                  <label className="uxu-doc-config-item">
                    <span>collabRoom:</span>
                    <input className="uxu-doc-config-input" value={collabRoom} onChange={(e) => setCollabRoom(e.target.value)} />
                  </label>
                  <label className="uxu-doc-config-item">
                    <span>collabUserName:</span>
                    <input className="uxu-doc-config-input" style={{ width: 110 }} value={collabUser} onChange={(e) => setCollabUser(e.target.value)} />
                  </label>
                  <button
                    type="button"
                    className="tx-mini-btn"
                    onClick={() => window.open(window.location.href, '_blank', 'noopener,noreferrer')}
                  >
                    <ExternalLink size={12} />
                    {isTR ? 'Yeni Sekmede Test Et' : 'Open Sync Tab'}
                  </button>
                </div>
                <div className="uxu-doc-stage">
                  <TexidorEditor
                    key={`${collabRoom}-${collabUser}`}
                    locale={lang}
                    theme={effectiveDemoTheme}
                    collabRoom={collabRoom}
                    collabUserName={collabUser}
                    height={350}
                    initialMarkdown={`### Canlı CRDT Odası: \`${collabRoom}\`\n\nİkinci sekmede yazdığınız her değişiklik Yjs CRDT ile anlık olarak buraya yansır.`}
                  />
                </div>
              </div>
            </>
          )}

          {topic === 'i18n-css' && (
            <>
              <header className="uxu-doc-hero">
                <span className="uxu-doc-eyebrow">i18n &amp; Modern CSS</span>
                <h1 className="uxu-doc-title">{isTR ? 'Çoklu Dil (i18n) & Modern W3C CSS' : 'i18n & Modern W3C CSS'}</h1>
                <p className="uxu-doc-lead">
                  {isTR
                    ? 'Editör dilini ve temasını canlı değiştirerek tüm araç çubuğu, modal ve ARIA etiketlerinin anında güncellendiğini görün.'
                    : 'Toggle editor locale and theme live to see every toolbar tooltip, modal, and ARIA label update immediately.'}
                </p>
              </header>

              <div className="uxu-doc-preview">
                <div className="uxu-doc-config-bar">
                  <label className="uxu-doc-config-item">
                    <span>locale:</span>
                    <select className="uxu-doc-config-select" value={demoLocale} onChange={(e) => setDemoLocale(e.target.value as 'tr' | 'en')}>
                      <option value="tr">tr (Türkçe)</option>
                      <option value="en">en (English)</option>
                    </select>
                  </label>
                  <label className="uxu-doc-config-item">
                    <span>theme:</span>
                    <select className="uxu-doc-config-select" value={demoThemeOverride} onChange={(e) => setDemoThemeOverride(e.target.value as 'inherit' | 'dark' | 'light')}>
                      <option value="inherit">inherit</option>
                      <option value="dark">dark</option>
                      <option value="light">light</option>
                    </select>
                  </label>
                </div>
                <div className="uxu-doc-stage">
                  <TexidorEditor
                    locale={demoLocale}
                    theme={effectiveDemoTheme}
                    height={320}
                    initialMarkdown={
                      demoLocale === 'tr'
                        ? '### Türkçe Arayüz Aktif\n\n`registerLocale()` ile Almanca, Fransızca veya Arapça (RTL) dahil istediğiniz dili ekleyebilirsiniz.'
                        : '### English Interface Active\n\nUse `registerLocale()` to add German, French, Arabic (RTL), or any custom dictionary.'
                    }
                  />
                </div>
              </div>

              <HighlightedSnippet
                language="tsx"
                code={`import { registerLocale, TexidorEditor } from 'texidorgl';

registerLocale('de', {
  modeWysiwyg: 'Visuell (W3C)',
  mcpPrompt: 'Mit MCP bearbeiten',
});

<TexidorEditor locale="${demoLocale}" theme="${effectiveDemoTheme}" />`}
              />
            </>
          )}

          <footer className="uxu-doc-nav-footer">
            {prevItem ? (
              <button type="button" className="uxu-doc-nav-card" onClick={() => onSelectTopic(prevItem.id)}>
                <span style={{ fontSize: 11, color: 'var(--uxu-text-muted)' }}>← {isTR ? 'Önceki' : 'Previous'}</span>
                <strong style={{ fontSize: 13.5 }}>{prevItem.label}</strong>
              </button>
            ) : <span />}
            {nextItem && (
              <button
                type="button"
                className="uxu-doc-nav-card"
                style={{ textAlign: 'right', alignItems: 'flex-end' }}
                onClick={() => onSelectTopic(nextItem.id)}
              >
                <span style={{ fontSize: 11, color: 'var(--uxu-text-muted)' }}>{isTR ? 'Sonraki' : 'Next'} →</span>
                <strong style={{ fontSize: 13.5 }}>{nextItem.label}</strong>
              </button>
            )}
          </footer>
        </article>
      </div>
    </div>
  );
};
