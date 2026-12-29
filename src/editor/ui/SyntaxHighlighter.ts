export type HighlightLang =
  | 'html'
  | 'markdown'
  | 'tsx'
  | 'typescript'
  | 'css'
  | 'json'
  | 'bash'
  | 'mermaid';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightHtml(code: string): string {
  const escaped = esc(code);
  return escaped
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="tx-tok-comment">$1</span>')
    .replace(
      /(&lt;\/?)([\w-]+)([\s\S]*?)(\/?&gt;)/g,
      (_m, open: string, tag: string, attrs: string, close: string) => {
        const coloredAttrs = attrs.replace(
          /([\w:-]+)(=)(&quot;[^&]*&quot;|"[^"]*"|'[^']*')/g,
          '<span class="tx-tok-attr">$1</span><span class="tx-tok-punct">$2</span><span class="tx-tok-str">$3</span>'
        );
        return `<span class="tx-tok-punct">${open}</span><span class="tx-tok-tag">${tag}</span>${coloredAttrs}<span class="tx-tok-punct">${close}</span>`;
      }
    );
}

function highlightMarkdown(code: string): string {
  return esc(code)
    .split('\n')
    .map((line) => {
      if (/^#{1,6}\s/.test(line)) {
        return `<span class="tx-tok-heading">${line}</span>`;
      }
      if (/^```/.test(line)) {
        return `<span class="tx-tok-keyword">${line}</span>`;
      }
      if (/^&gt;\s?/.test(line)) {
        return `<span class="tx-tok-comment">${line}</span>`;
      }
      return line
        .replace(/(`[^`]+`)/g, '<span class="tx-tok-str">$1</span>')
        .replace(/(\*\*[^*]+\*\*)/g, '<span class="tx-tok-tag">$1</span>')
        .replace(/(\*[^*]+\*)/g, '<span class="tx-tok-attr">$1</span>')
        .replace(/^(\s*[-*+]\s+\[[ xX]\]|\s*[-*+]\s|\s*\d+\.\s)/, '<span class="tx-tok-keyword">$1</span>')
        .replace(/(\[[^\]]+\])(\([^)]+\))/g, '<span class="tx-tok-fn">$1</span><span class="tx-tok-str">$2</span>');
    })
    .join('\n');
}

function highlightCode(code: string, lang: HighlightLang): string {
  const escaped = esc(code);
  if (lang === 'json') {
    return escaped
      .replace(/("[^"]*")(\s*:)/g, '<span class="tx-tok-attr">$1</span>$2')
      .replace(/(:\s*)("[^"]*")/g, '$1<span class="tx-tok-str">$2</span>')
      .replace(/\b(true|false|null)\b/g, '<span class="tx-tok-keyword">$1</span>')
      .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tx-tok-num">$1</span>');
  }
  if (lang === 'bash') {
    return escaped
      .replace(/(#.*)$/gm, '<span class="tx-tok-comment">$1</span>')
      .replace(/\b(npm|npx|node|git|ssh|curl|cd|export)\b/g, '<span class="tx-tok-keyword">$1</span>')
      .replace(/(--[\w-]+)/g, '<span class="tx-tok-attr">$1</span>')
      .replace(/("[^"]*"|'[^']*')/g, '<span class="tx-tok-str">$1</span>');
  }
  if (lang === 'css') {
    return escaped
      .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="tx-tok-comment">$1</span>')
      .replace(/(@[\w-]+)/g, '<span class="tx-tok-keyword">$1</span>')
      .replace(/([\w-]+)(\s*:)/g, '<span class="tx-tok-attr">$1</span>$2')
      .replace(/(#[0-9a-fA-F]{3,8}|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw)\b)/g, '<span class="tx-tok-num">$1</span>');
  }
  if (lang === 'mermaid') {
    return escaped
      .replace(/\b(flowchart|graph|sequenceDiagram|stateDiagram-v2|participant|TD|LR|TB)\b/g, '<span class="tx-tok-keyword">$1</span>')
      .replace(/(--&gt;|--&gt;\|[^|]*\||--&gt;&gt;)/g, '<span class="tx-tok-punct">$1</span>')
      .replace(/("[^"]*")/g, '<span class="tx-tok-str">$1</span>');
  }

  // TypeScript / TSX
  return escaped
    .replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g, '<span class="tx-tok-comment">$1</span>')
    .replace(/('[^']*'|"[^"]*"|`[^`]*`)/g, '<span class="tx-tok-str">$1</span>')
    .replace(
      /\b(import|export|from|const|let|var|function|return|async|await|type|interface|new|if|else|true|false|null|undefined)\b/g,
      '<span class="tx-tok-keyword">$1</span>'
    )
    .replace(/\b([A-Z][A-Za-z0-9_]*)\b/g, '<span class="tx-tok-fn">$1</span>')
    .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tx-tok-num">$1</span>');
}

export function highlightSyntax(code: string, lang: HighlightLang): string {
  if (!code) return '';
  if (lang === 'html') return highlightHtml(code);
  if (lang === 'markdown') return highlightMarkdown(code);
  return highlightCode(code, lang);
}
