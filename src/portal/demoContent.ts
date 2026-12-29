export const HERO_DEMO_MARKDOWN_TR = `# TexidorGL — WebGL2 & W3C Modern Editör

**TexidorGL**, 2027 standartları için tasarlanmış; **HTML5**, **Markdown (GFM)** ve **Mermaid** diyagramlarını tek çatıda birleştiren WebGL2 hızlandırmalı React editörüdür.

> Herhangi bir paragrafı seçip **Ctrl+K** (veya üstteki **MCP Prompt**) düğmesine basarak niyetinizi yazın; yerel MCP sunucusu içeriği satır içi diff ile güncellesin.

\`\`\`mermaid
flowchart LR
    A["HTML / Markdown"] --> B["TexidorGL AST"]
    B --> C["WebGL2 / WebGPU"]
    C --> D["W3C Tutarli Cikti"]
\`\`\`

- [x] WebGL2 birincil motor + WebGPU backend desteği
- [x] Base64 & Pre-Production Backend resim yükleme
- [x] Yjs CRDT çoklu sekme eşzamanlı çalışma

| Özellik | TexidorGL | Klasik DOM Editörleri |
| --- | --- | --- |
| Render Motoru | WebGL2 + WebGPU | Sadece DOM |
| Mermaid Flowchart | Yerleşik Canlı Editör | Harici Eklenti |
| Yerel MCP Diff | Yerleşik (Ctrl+K) | Yok |`;

export const HERO_DEMO_MARKDOWN_EN = `# TexidorGL — WebGL2 & W3C Modern Editor

**TexidorGL** is a 2027-ready WebGL2-accelerated React editor uniting **HTML5**, **Markdown (GFM)**, and interactive **Mermaid** flowcharts in one headless engine.

> Select any paragraph and press **Ctrl+K** (or click **MCP Prompt**) to express your intent; your local MCP bridge streams an inline visual diff.

\`\`\`mermaid
flowchart LR
    A["HTML / Markdown"] --> B["TexidorGL AST"]
    B --> C["WebGL2 / WebGPU"]
    C --> D["W3C Exact Output"]
\`\`\`

- [x] WebGL2 primary engine + WebGPU backend
- [x] Dual Base64 & Pre-Production Backend image upload
- [x] Yjs CRDT multi-tab real-time collaboration`;

export const SAMPLE_FULL_HTML_PAGE = `<!doctype html>
<html lang="tr">
<head>
  <title>Kurumsal Ürün Duyurusu</title>
  <style>
    .hero-note { border-left: 4px solid #6366f1; padding-left: 12px; }
  </style>
</head>
<body>
  <article class="texidor-content">
    <h1>W3C Uyumlu HTML Sayfasını Doğrudan Düzenle</h1>
    <p class="hero-note">Bu sayfa doğrudan tam bir <strong>HTML5</strong> dokümanından içe aktarıldı. Başlıkları, tabloları ve stilleri tıpkı <em>Google Docs</em> gibi düzenleyip sıfır sapmayla dışa aktarabilirsiniz.</p>
    <table>
      <tr><th>Standart</th><th>Uyumluluk</th></tr>
      <tr><td>W3C CSS Layers (@layer)</td><td>%100</td></tr>
      <tr><td>Semantic HTML5 Export</td><td>%100</td></tr>
    </table>
  </article>
</body>
</html>`;
