import {
  createBlockId,
  escapeHtml,
  stripHtmlToText,
  type TableCellData,
  type TexidorBlock,
  type TexidorDocument,
} from './types';

export interface HtmlExportOptions {
  includeScopedStyles?: boolean;
  fullDocument?: boolean;
  lang?: string;
}

export const W3C_CONTENT_STYLES = `@layer texidor-content {
  .texidor-content {
    font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    line-height: 1.7;
    color: inherit;
    max-inline-size: 100%;
    overflow-wrap: anywhere;
  }
  .texidor-content :is(h1, h2, h3, h4, h5, h6) {
    font-weight: 700;
    line-height: 1.25;
    margin-block: 1.25em 0.5em;
    letter-spacing: -0.02em;
  }
  .texidor-content h1 { font-size: clamp(1.75rem, 3vw, 2.25rem); }
  .texidor-content h2 { font-size: clamp(1.4rem, 2.4vw, 1.75rem); }
  .texidor-content h3 { font-size: 1.25rem; }
  .texidor-content p { margin-block: 0.65em; }
  .texidor-content blockquote {
    border-inline-start: 3px solid #6366f1;
    padding-inline-start: 1rem;
    margin-inline: 0;
    opacity: 0.9;
    font-style: italic;
  }
  .texidor-content pre {
    padding: 1rem;
    border-radius: 0.625rem;
    background: rgba(15, 23, 42, 0.85);
    color: #e2e8f0;
    overflow-x: auto;
    font-family: "JetBrains Mono", ui-monospace, monospace;
    font-size: 0.875rem;
  }
  .texidor-content table {
    width: 100%;
    border-collapse: collapse;
    margin-block: 1rem;
  }
  .texidor-content :is(th, td) {
    border: 1px solid rgba(148, 163, 184, 0.35);
    padding: 0.55rem 0.75rem;
    text-align: start;
  }
  .texidor-content th { font-weight: 600; background: rgba(99, 102, 241, 0.08); }
  .texidor-content figure { margin-block: 1rem; text-align: center; }
  .texidor-content img { max-inline-size: 100%; height: auto; border-radius: 0.5rem; }
  .texidor-content figcaption { font-size: 0.85rem; opacity: 0.75; margin-block-start: 0.4rem; }
  .texidor-content hr { border: 0; border-block-start: 1px solid rgba(148, 163, 184, 0.3); margin-block: 1.5rem; }
}`;

function styleAttr(block: TexidorBlock): string {
  const parts: string[] = [];
  if (block.align && block.align !== 'left') parts.push(`text-align:${block.align}`);
  if (block.inlineStyle) parts.push(block.inlineStyle);
  return parts.length > 0 ? ` style="${escapeHtml(parts.join(';'))}"` : '';
}

function classAttr(block: TexidorBlock, extra = ''): string {
  const cls = [extra, block.className].filter(Boolean).join(' ').trim();
  return cls ? ` class="${escapeHtml(cls)}"` : '';
}

export function serializeDocumentToHTML(
  doc: TexidorDocument,
  options: HtmlExportOptions = {}
): string {
  const lines: string[] = [];
  let i = 0;

  while (i < doc.blocks.length) {
    const b = doc.blocks[i];

    if (b.type === 'bulletList' || b.type === 'orderedList' || b.type === 'taskList') {
      const listType = b.type;
      const tag = listType === 'orderedList' ? 'ol' : 'ul';
      const listCls = listType === 'taskList' ? ' class="texidor-task-list"' : '';
      lines.push(`<${tag}${listCls}>`);
      while (i < doc.blocks.length && doc.blocks[i].type === listType) {
        const item = doc.blocks[i];
        if (listType === 'taskList') {
          const checked = item.checked ? ' checked' : '';
          lines.push(
            `  <li data-checked="${item.checked ? 'true' : 'false'}"><input type="checkbox"${checked} disabled /> <span>${item.html}</span></li>`
          );
        } else {
          lines.push(`  <li>${item.html}</li>`);
        }
        i++;
      }
      lines.push(`</${tag}>`);
      continue;
    }

    switch (b.type) {
      case 'heading': {
        const lvl = b.level || 2;
        lines.push(`<h${lvl}${classAttr(b)}${styleAttr(b)}>${b.html}</h${lvl}>`);
        break;
      }
      case 'blockquote':
        lines.push(`<blockquote${classAttr(b)}${styleAttr(b)}>${b.html}</blockquote>`);
        break;
      case 'codeBlock': {
        const lang = b.language ? ` class="language-${escapeHtml(b.language)}"` : '';
        lines.push(`<pre><code${lang}>${escapeHtml(b.text)}</code></pre>`);
        break;
      }
      case 'mermaid':
        lines.push(
          `<div class="mermaid" data-texidor-mermaid="true">\n${escapeHtml(b.mermaidCode || b.text)}\n</div>`
        );
        break;
      case 'image': {
        const w = b.width ? ` style="width:${escapeHtml(b.width)}"` : '';
        const figCap = b.caption ? `<figcaption>${escapeHtml(b.caption)}</figcaption>` : '';
        lines.push(
          `<figure${classAttr(b)}${styleAttr(b)}><img src="${escapeHtml(b.src || '')}" alt="${escapeHtml(b.alt || '')}"${w} />${figCap}</figure>`
        );
        break;
      }
      case 'table': {
        const rows = b.rows || [];
        const rowsHtml = rows
          .map(
            (row) =>
              `  <tr>${row
                .map((cell) => {
                  const tag = cell.header ? 'th' : 'td';
                  return `<${tag}>${cell.html}</${tag}>`;
                })
                .join('')}</tr>`
          )
          .join('\n');
        lines.push(`<table${classAttr(b)}>\n${rowsHtml}\n</table>`);
        break;
      }
      case 'divider':
        lines.push('<hr />');
        break;
      case 'htmlSection':
        lines.push(`<section${classAttr(b, 'texidor-html-section')}${styleAttr(b)}>${b.html}</section>`);
        break;
      default:
        lines.push(`<p${classAttr(b)}${styleAttr(b)}>${b.html}</p>`);
        break;
    }
    i++;
  }

  const bodyContent = `<article class="texidor-content">\n${lines.join('\n')}\n</article>`;
  const combinedCss = [
    options.includeScopedStyles ? W3C_CONTENT_STYLES : '',
    doc.customCss ? doc.customCss : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  if (options.fullDocument) {
    const lang = options.lang || 'tr';
    return `<!doctype html>
<html lang="${escapeHtml(lang)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(doc.title)}</title>
  <style>
${combinedCss || W3C_CONTENT_STYLES}
  </style>
</head>
<body>
${bodyContent}
</body>
</html>`;
  }

  if (combinedCss) {
    return `<style>\n${combinedCss}\n</style>\n${bodyContent}`;
  }
  return bodyContent;
}

export function parseHTMLToDocument(htmlInput: string, fallbackTitle = 'Imported HTML'): TexidorDocument {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(htmlInput, 'text/html');
  const title = parsed.title?.trim() || fallbackTitle;

  const styles: string[] = [];
  parsed.querySelectorAll('style').forEach((styleEl) => {
    const css = styleEl.textContent?.trim();
    if (css && !css.includes('@layer texidor-content')) {
      styles.push(css);
    }
  });

  const root = parsed.querySelector('article.texidor-content') || parsed.body;
  const blocks: TexidorBlock[] = [];

  const extractAlign = (el: HTMLElement): TexidorBlock['align'] => {
    const ta = el.style?.textAlign;
    if (ta === 'center' || ta === 'right' || ta === 'justify' || ta === 'left') return ta;
    return undefined;
  };

  const visitElement = (el: Element): void => {
    const tag = el.tagName.toLowerCase();
    const htmlEl = el as HTMLElement;

    if (tag === 'style' || tag === 'script' || tag === 'meta' || tag === 'link') return;

    if (/^h[1-6]$/.test(tag)) {
      const level = Number(tag[1]) as 1 | 2 | 3 | 4 | 5 | 6;
      blocks.push({
        id: createBlockId(),
        type: 'heading',
        level,
        html: htmlEl.innerHTML,
        text: stripHtmlToText(htmlEl.innerHTML),
        align: extractAlign(htmlEl),
        className: htmlEl.className || undefined,
      });
      return;
    }

    if (tag === 'p') {
      blocks.push({
        id: createBlockId(),
        type: 'paragraph',
        html: htmlEl.innerHTML,
        text: stripHtmlToText(htmlEl.innerHTML),
        align: extractAlign(htmlEl),
        className: htmlEl.className || undefined,
      });
      return;
    }

    if (tag === 'blockquote') {
      blocks.push({
        id: createBlockId(),
        type: 'blockquote',
        html: htmlEl.innerHTML,
        text: stripHtmlToText(htmlEl.innerHTML),
        align: extractAlign(htmlEl),
      });
      return;
    }

    if (tag === 'ul' || tag === 'ol') {
      const isTask = htmlEl.classList.contains('texidor-task-list');
      htmlEl.querySelectorAll(':scope > li').forEach((li) => {
        const checkbox = li.querySelector('input[type="checkbox"]') as HTMLInputElement | null;
        if (isTask || checkbox) {
          const clone = li.cloneNode(true) as HTMLElement;
          clone.querySelector('input[type="checkbox"]')?.remove();
          const inner = clone.innerHTML.trim();
          blocks.push({
            id: createBlockId(),
            type: 'taskList',
            checked: Boolean(checkbox?.checked || li.getAttribute('data-checked') === 'true'),
            html: inner,
            text: stripHtmlToText(inner),
          });
        } else {
          blocks.push({
            id: createBlockId(),
            type: tag === 'ol' ? 'orderedList' : 'bulletList',
            html: li.innerHTML,
            text: stripHtmlToText(li.innerHTML),
          });
        }
      });
      return;
    }

    if (tag === 'pre') {
      const codeEl = htmlEl.querySelector('code');
      const cls = codeEl?.className || '';
      const langMatch = cls.match(/language-([\w-]+)/);
      const raw = codeEl?.textContent ?? htmlEl.textContent ?? '';
      if (langMatch?.[1] === 'mermaid') {
        blocks.push({
          id: createBlockId(),
          type: 'mermaid',
          mermaidCode: raw.trim(),
          html: escapeHtml(raw.trim()),
          text: raw.trim(),
        });
      } else {
        blocks.push({
          id: createBlockId(),
          type: 'codeBlock',
          language: langMatch?.[1] || 'typescript',
          html: escapeHtml(raw),
          text: raw,
        });
      }
      return;
    }

    if (htmlEl.classList.contains('mermaid') || htmlEl.getAttribute('data-texidor-mermaid') === 'true') {
      const code = (htmlEl.textContent || '').trim();
      blocks.push({
        id: createBlockId(),
        type: 'mermaid',
        mermaidCode: code,
        html: escapeHtml(code),
        text: code,
      });
      return;
    }

    if (tag === 'figure' || tag === 'img') {
      const img = (tag === 'img' ? htmlEl : htmlEl.querySelector('img')) as HTMLImageElement | null;
      const cap = tag === 'figure' ? htmlEl.querySelector('figcaption')?.textContent || '' : '';
      if (img) {
        blocks.push({
          id: createBlockId(),
          type: 'image',
          src: img.getAttribute('src') || '',
          alt: img.getAttribute('alt') || '',
          caption: cap,
          width: img.style?.width || undefined,
          html: '',
          text: img.getAttribute('alt') || cap || 'image',
          align: extractAlign(htmlEl),
        });
      }
      return;
    }

    if (tag === 'table') {
      const rows: TableCellData[][] = [];
      htmlEl.querySelectorAll('tr').forEach((tr) => {
        const row: TableCellData[] = [];
        tr.querySelectorAll('th, td').forEach((cell) => {
          row.push({
            id: createBlockId('cell'),
            html: cell.innerHTML,
            header: cell.tagName.toLowerCase() === 'th',
          });
        });
        if (row.length > 0) rows.push(row);
      });
      blocks.push({
        id: createBlockId(),
        type: 'table',
        rows,
        html: '',
        text: rows.map((r) => r.map((c) => stripHtmlToText(c.html)).join(' | ')).join('\n'),
      });
      return;
    }

    if (tag === 'hr') {
      blocks.push({ id: createBlockId(), type: 'divider', html: '', text: '---' });
      return;
    }

    if (tag === 'section' || tag === 'article' || tag === 'main' || tag === 'div' || tag === 'header') {
      const hasBlockChildren = Array.from(htmlEl.children).some((c) =>
        /^(h[1-6]|p|ul|ol|pre|table|figure|blockquote|hr|section|article|div|header)$/i.test(c.tagName)
      );
      if (hasBlockChildren) {
        Array.from(htmlEl.children).forEach(visitElement);
      } else if (htmlEl.innerHTML.trim()) {
        blocks.push({
          id: createBlockId(),
          type: tag === 'section' ? 'htmlSection' : 'paragraph',
          html: htmlEl.innerHTML,
          text: stripHtmlToText(htmlEl.innerHTML),
          className: htmlEl.className || undefined,
          inlineStyle: htmlEl.getAttribute('style') || undefined,
        });
      }
      return;
    }

    if (htmlEl.innerHTML.trim()) {
      blocks.push({
        id: createBlockId(),
        type: 'paragraph',
        html: htmlEl.innerHTML,
        text: stripHtmlToText(htmlEl.innerHTML),
      });
    }
  };

  Array.from(root.children).forEach(visitElement);

  if (blocks.length === 0 && root.textContent?.trim()) {
    blocks.push({
      id: createBlockId(),
      type: 'paragraph',
      html: escapeHtml(root.textContent.trim()),
      text: root.textContent.trim(),
    });
  }

  return {
    id: createBlockId('doc'),
    title,
    customCss: styles.join('\n\n'),
    blocks:
      blocks.length > 0
        ? blocks
        : [{ id: createBlockId(), type: 'paragraph', html: '', text: '' }],
    updatedAt: Date.now(),
  };
}
