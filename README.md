# TexidorGL v1.0.4

[![npm version](https://img.shields.io/badge/version-1.0.4-6366f1.svg)](https://www.npmjs.com/package/texidorgl)
[![license](https://img.shields.io/badge/license-MIT-10b981.svg)](./LICENSE)

**TexidorGL** is a WebGL2 & WebGPU accelerated modern **HTML5 + Markdown (GFM) + Mermaid** rich text editor for React, designed for 2027 web standards.

- Live Demo & Docs: **https://texidorgl.truncgil.com**
- NPM Package: **https://www.npmjs.com/package/texidorgl**
- Repository: **https://github.com/umitunc/texidorgl**

## Highlights

- **WebGL2 Primary Engine + WebGPU Backend**: Instanced glyph texture atlas, single-draw-call text quads, 60–120 FPS smooth scrolling, and optional WebGPU WGSL backend.
- **W3C HTML5 & Modern CSS Fidelity**: `@layer texidor-content` scoped styling ensures zero visual divergence between the editor and target web pages. Import full HTML pages and edit them with Google Docs ease.
- **Markdown (GFM) & Interactive Mermaid Flowcharts**: Bidirectional Markdown conversion and live split Mermaid diagram editor (`flowchart`, `sequence`, `state`, `er`).
- **Dual Image Upload**: Instant **Base64** embedding OR **Pre-Production Backend** multipart/presigned upload with progress and auth headers.
- **Local MCP & AI Prompt Editing (`Ctrl+K`)**: Select a paragraph, write your intent, and review/accept inline streaming diffs via the bundled local MCP server (`npx texidorgl-mcp`).
- **Yjs CRDT Collaboration & Plugin SDK**: Multi-tab `BroadcastChannel` + production `WebSocket` sync with peer cursors and extensible TypeScript plugins.
- **Built-in i18n**: Turkish (`tr`) & English (`en`) out-of-the-box + `registerLocale()`.

## Quick Start

```bash
npm install texidorgl
```

```tsx
import { TexidorEditor } from 'texidorgl';
import 'texidorgl/styles';

export function App() {
  return (
    <TexidorEditor
      locale="tr"
      theme="dark"
      preferredBackend="webgl2"
      collabRoom="my-doc-room"
      imageUpload={{ mode: 'base64' }}
      initialMarkdown="# Hello TexidorGL"
      onChange={({ html, markdown }) => console.log({ html, markdown })}
    />
  );
}
```

## Local MCP Server

```bash
npx -y -p texidorgl texidorgl-mcp
```

Exposes JSON-RPC 2.0 stdio tools (`get_document`, `get_selection`, `propose_edit_diff`, `insert_mermaid`) and a local HTTP bridge on `http://127.0.0.1:4317`.

## License

MIT © Trunçgil Teknoloji
