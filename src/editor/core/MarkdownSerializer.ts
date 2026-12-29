import {
  createBlockId,
  escapeHtml,
  stripHtmlToText,
  type TableCellData,
  type TexidorBlock,
  type TexidorDocument,
} from './types';

function inlineHtmlToMarkdown(html: string): string {
  return html
    .replace(/<(strong|b)>(.*?)<\/\1>/gi, '**$2**')
    .replace(/<(em|i)>(.*?)<\/\1>/gi, '*$2*')
    .replace(/<(del|s)>(.*?)<\/\1>/gi, '~~$2~~')
    .replace(/<code>(.*?)<\/code>/gi, '`$1`')
    .replace(/<a\s+[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, '[$2]($1)')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
}

function inlineMarkdownToHtml(md: string): string {
  let out = escapeHtml(md);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );
  return out;
}

export function serializeDocumentToMarkdown(doc: TexidorDocument): string {
  const parts: string[] = [];
  let orderedIndex = 1;

  for (const b of doc.blocks) {
    if (b.type !== 'orderedList') orderedIndex = 1;

    switch (b.type) {
      case 'heading': {
        const hashes = '#'.repeat(b.level || 2);
        parts.push(`${hashes} ${inlineHtmlToMarkdown(b.html)}`);
        break;
      }
      case 'blockquote':
        parts.push(`> ${inlineHtmlToMarkdown(b.html)}`);
        break;
      case 'bulletList':
        parts.push(`- ${inlineHtmlToMarkdown(b.html)}`);
        break;
      case 'orderedList':
        parts.push(`${orderedIndex++}. ${inlineHtmlToMarkdown(b.html)}`);
        break;
      case 'taskList':
        parts.push(`- [${b.checked ? 'x' : ' '}] ${inlineHtmlToMarkdown(b.html)}`);
        break;
      case 'codeBlock':
        parts.push(`\`\`\`${b.language || ''}\n${b.text}\n\`\`\``);
        break;
      case 'mermaid':
        parts.push(`\`\`\`mermaid\n${b.mermaidCode || b.text}\n\`\`\``);
        break;
      case 'image':
        parts.push(`![${b.alt || b.caption || 'image'}](${b.src || ''})`);
        break;
      case 'divider':
        parts.push('---');
        break;
      case 'table': {
        const rows = b.rows || [];
        if (rows.length > 0) {
          const head = rows[0].map((c) => inlineHtmlToMarkdown(c.html)).join(' | ');
          const sep = rows[0].map(() => '---').join(' | ');
          const body = rows
            .slice(1)
            .map((r) => `| ${r.map((c) => inlineHtmlToMarkdown(c.html)).join(' | ')} |`)
            .join('\n');
          parts.push(`| ${head} |\n| ${sep} |${body ? `\n${body}` : ''}`);
        }
        break;
      }
      default:
        parts.push(inlineHtmlToMarkdown(b.html));
        break;
    }
  }

  return parts.join('\n\n');
}

export function parseMarkdownToDocument(markdown: string, title = 'Markdown Document'): TexidorDocument {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: TexidorBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // Fenced code or Mermaid block
    const fenceMatch = line.match(/^```([\w-]*)\s*$/);
    if (fenceMatch) {
      const lang = (fenceMatch[1] || '').trim().toLowerCase();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        buf.push(lines[i]);
        i++;
      }
      i++;
      const code = buf.join('\n');
      if (lang === 'mermaid') {
        blocks.push({
          id: createBlockId(),
          type: 'mermaid',
          mermaidCode: code,
          html: escapeHtml(code),
          text: code,
        });
      } else {
        blocks.push({
          id: createBlockId(),
          type: 'codeBlock',
          language: lang || 'typescript',
          html: escapeHtml(code),
          text: code,
        });
      }
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6;
      const html = inlineMarkdownToHtml(headingMatch[2].trim());
      blocks.push({
        id: createBlockId(),
        type: 'heading',
        level,
        html,
        text: stripHtmlToText(html),
      });
      i++;
      continue;
    }

    // Horizontal Rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      blocks.push({ id: createBlockId(), type: 'divider', html: '', text: '---' });
      i++;
      continue;
    }

    // Image
    const imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      blocks.push({
        id: createBlockId(),
        type: 'image',
        alt: imgMatch[1],
        caption: imgMatch[1],
        src: imgMatch[2],
        html: '',
        text: imgMatch[1] || 'image',
      });
      i++;
      continue;
    }

    // Task list
    const taskMatch = line.match(/^[-*]\s+\[([ xX])\]\s+(.*)$/);
    if (taskMatch) {
      const html = inlineMarkdownToHtml(taskMatch[2]);
      blocks.push({
        id: createBlockId(),
        type: 'taskList',
        checked: taskMatch[1].toLowerCase() === 'x',
        html,
        text: stripHtmlToText(html),
      });
      i++;
      continue;
    }

    // Bullet list
    const bulletMatch = line.match(/^[-*+]\s+(.*)$/);
    if (bulletMatch) {
      const html = inlineMarkdownToHtml(bulletMatch[1]);
      blocks.push({
        id: createBlockId(),
        type: 'bulletList',
        html,
        text: stripHtmlToText(html),
      });
      i++;
      continue;
    }

    // Ordered list
    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      const html = inlineMarkdownToHtml(orderedMatch[1]);
      blocks.push({
        id: createBlockId(),
        type: 'orderedList',
        html,
        text: stripHtmlToText(html),
      });
      i++;
      continue;
    }

    // Blockquote
    const quoteMatch = line.match(/^>\s?(.*)$/);
    if (quoteMatch) {
      const html = inlineMarkdownToHtml(quoteMatch[1]);
      blocks.push({
        id: createBlockId(),
        type: 'blockquote',
        html,
        text: stripHtmlToText(html),
      });
      i++;
      continue;
    }

    // GFM Table
    if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      const parseRow = (raw: string, header: boolean): TableCellData[] =>
        raw
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => ({
            id: createBlockId('cell'),
            html: inlineMarkdownToHtml(cell.trim()),
            header,
          }));
      const rows: TableCellData[][] = [parseRow(line, true)];
      i += 2;
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(parseRow(lines[i], false));
        i++;
      }
      blocks.push({
        id: createBlockId(),
        type: 'table',
        rows,
        html: '',
        text: rows.map((r) => r.map((c) => stripHtmlToText(c.html)).join(' | ')).join('\n'),
      });
      continue;
    }

    // Paragraph
    const html = inlineMarkdownToHtml(line);
    blocks.push({
      id: createBlockId(),
      type: 'paragraph',
      html,
      text: stripHtmlToText(html),
    });
    i++;
  }

  return {
    id: createBlockId('doc'),
    title,
    customCss: '',
    blocks:
      blocks.length > 0
        ? blocks
        : [{ id: createBlockId(), type: 'paragraph', html: '', text: '' }],
    updatedAt: Date.now(),
  };
}
