import { describe, expect, it, vi } from 'vitest';
import {
  DocumentModel,
  getMessages,
  highlightSyntax,
  parseHTMLToDocument,
  parseMarkdownToDocument,
  PluginManager,
  registerLocale,
  requestMcpSelectionEdit,
  serializeDocumentToHTML,
  serializeDocumentToMarkdown,
  uploadImageAsset,
} from '../src/editor';

describe('DocumentModel', () => {
  it('supports block CRUD, undo/redo, findAndReplace, and stats', () => {
    const model = new DocumentModel({
      title: 'Test Doc',
      blocks: [
        { id: 'b1', type: 'heading', level: 1, html: 'Merhaba Dünya', text: 'Merhaba Dünya' },
        { id: 'b2', type: 'paragraph', html: 'TexidorGL WebGL2 motoru hızlıdır.', text: 'TexidorGL WebGL2 motoru hızlıdır.' },
      ],
    });

    expect(model.getStats().blocks).toBe(2);
    expect(model.getStats().words).toBe(6);

    const replaced = model.findAndReplace('WebGL2', 'WebGL2/WebGPU');
    expect(replaced).toBe(1);
    expect(model.getDocument().blocks[1].text).toContain('WebGL2/WebGPU');

    expect(model.canUndo()).toBe(true);
    model.undo();
    expect(model.getDocument().blocks[1].text).toContain('WebGL2 motoru');

    expect(model.canRedo()).toBe(true);
    model.redo();
    expect(model.getDocument().blocks[1].text).toContain('WebGL2/WebGPU');
  });
});

describe('W3C HTML5 Serializer', () => {
  it('imports a full HTML page and exports W3C-compliant HTML with scoped styles', () => {
    const raw = `<!doctype html>
      <html>
        <head><title>Demo Page</title><style>.custom-note { color: indigo; }</style></head>
        <body>
          <h1>Başlık</h1>
          <p class="custom-note">Merhaba <strong>W3C</strong></p>
          <table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table>
        </body>
      </html>`;

    const doc = parseHTMLToDocument(raw);
    expect(doc.title).toBe('Demo Page');
    expect(doc.customCss).toContain('.custom-note');
    expect(doc.blocks.length).toBe(3);
    expect(doc.blocks[2].type).toBe('table');

    const exported = serializeDocumentToHTML(doc, { fullDocument: true, includeScopedStyles: true });
    expect(exported).toContain('<!doctype html>');
    expect(exported).toContain('@layer texidor-content');
    expect(exported).toContain('<h1>Başlık</h1>');
    expect(exported).toContain('<table>');
  });
});

describe('Markdown (GFM) & Mermaid Serializer', () => {
  it('round-trips headings, tasks, tables, and mermaid flowcharts', () => {
    const md = `# Başlık

- [x] Görev tamamlandı

\`\`\`mermaid
flowchart TD
  A --> B
\`\`\`

| Kolon 1 | Kolon 2 |
| --- | --- |
| Veri 1 | Veri 2 |`;

    const doc = parseMarkdownToDocument(md);
    expect(doc.blocks.some((b) => b.type === 'mermaid')).toBe(true);
    expect(doc.blocks.some((b) => b.type === 'taskList' && b.checked)).toBe(true);
    expect(doc.blocks.some((b) => b.type === 'table')).toBe(true);

    const out = serializeDocumentToMarkdown(doc);
    expect(out).toContain('```mermaid');
    expect(out).toContain('- [x] Görev tamamlandı');
    expect(out).toContain('| Kolon 1 | Kolon 2 |');
  });
});

describe('ImageUploadManager (Base64 & Backend)', () => {
  it('uploads via backend customUploader or endpoint', async () => {
    const file = new File(['hello'], 'photo.png', { type: 'image/png' });
    const progressCalls: number[] = [];

    const res = await uploadImageAsset(
      file,
      {
        mode: 'backend',
        customUploader: async (_f, onProg) => {
          onProg(50);
          return 'https://preprod.truncgil.com/uploads/photo.png';
        },
      },
      (p) => progressCalls.push(p)
    );

    expect(res.mode).toBe('backend');
    expect(res.url).toBe('https://preprod.truncgil.com/uploads/photo.png');
    expect(progressCalls).toContain(100);
  });
});

describe('Local MCP AI Bridge, i18n & PluginManager', () => {
  it('produces an AI diff proposal for selected paragraph', async () => {
    const proposal = await requestMcpSelectionEdit({
      blockId: 'b1',
      selectedText: 'Bu paragraf çok uzun bir açıklama içeriyor. İkinci cümle burada.',
      prompt: 'özetle',
    });

    expect(proposal.status).toBe('ready');
    expect(proposal.proposedText.length).toBeGreaterThan(0);
    expect(proposal.proposedText.length).toBeLessThan(proposal.originalText.length);
  });

  it('supports TR/EN and custom locale registration', () => {
    expect(getMessages('tr').modeWysiwyg).toBe('Görsel (W3C)');
    expect(getMessages('en').modeWysiwyg).toBe('Visual (W3C)');
    registerLocale('de', { modeWysiwyg: 'Visuell' });
    expect(getMessages('de').modeWysiwyg).toBe('Visuell');
  });

  it('attaches and notifies plugins', () => {
    const pm = new PluginManager();
    const onInit = vi.fn();
    pm.register({
      name: 'demo-plugin',
      onInit,
      toolbarItems: [{ id: 'x', label: 'Demo', onClick: () => {} }],
    });
    pm.attach({
      getDocument: () => new DocumentModel().getDocument(),
      updateBlock: () => {},
      insertBlockAfter: () => ({ id: '1', type: 'paragraph', html: '', text: '' }),
      deleteBlock: () => {},
      executeCommand: () => {},
    });
    expect(onInit).toHaveBeenCalledTimes(1);
    expect(pm.getToolbarItems().length).toBe(1);
  });

  it('highlights bash and json without leaking class attribute markup', () => {
    const bashHtml = highlightSyntax('npx -y -p texidorgl texidorgl-mcp', 'bash');
    expect(bashHtml).toContain('<span class="tx-tok-keyword">npx</span>');
    expect(bashHtml).not.toContain('tx-tok-str');
    expect(bashHtml).not.toContain('&quot;tx-tok-keyword&quot;');

    const jsonHtml = highlightSyntax('{"command": "npx"}', 'json');
    expect(jsonHtml).toContain('<span class="tx-tok-attr">"command"</span>');
    expect(jsonHtml).toContain('<span class="tx-tok-str">"npx"</span>');
  });
});
