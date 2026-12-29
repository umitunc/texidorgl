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

function wrap(cls: string, text: string): string {
  return `<span class="${cls}">${esc(text)}</span>`;
}

function tokenizeSinglePass(
  code: string,
  regex: RegExp,
  classify: (match: RegExpExecArray) => string | null
): string {
  let out = '';
  let lastIndex = 0;
  let m: RegExpExecArray | null;
  regex.lastIndex = 0;

  while ((m = regex.exec(code)) !== null) {
    if (m.index > lastIndex) {
      out += esc(code.slice(lastIndex, m.index));
    }
    const cls = classify(m);
    out += cls ? wrap(cls, m[0]) : esc(m[0]);
    lastIndex = m.index + m[0].length;
    if (m[0].length === 0) regex.lastIndex += 1;
  }

  if (lastIndex < code.length) {
    out += esc(code.slice(lastIndex));
  }
  return out;
}

function highlightHtml(code: string): string {
  const regex = /(<!--[\s\S]*?-->)|(<\/?)([\w-]+)((?:\s+[\w:-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*)(\/?>)/g;
  let out = '';
  let lastIndex = 0;
  let m: RegExpExecArray | null;

  while ((m = regex.exec(code)) !== null) {
    if (m.index > lastIndex) out += esc(code.slice(lastIndex, m.index));
    if (m[1]) {
      out += wrap('tx-tok-comment', m[1]);
    } else {
      const open = wrap('tx-tok-punct', m[2]);
      const tag = wrap('tx-tok-tag', m[3]);
      const attrsRaw = m[4] || '';
      const attrs = tokenizeSinglePass(
        attrsRaw,
        /([\w:-]+)(=)("[^"]*"|'[^']*')/g,
        () => null
      );
      const coloredAttrs = attrsRaw.replace(
        /([\w:-]+)(=)("[^"]*"|'[^']*')/g,
        (_a, k: string, eq: string, v: string) =>
          `${wrap('tx-tok-attr', k)}${wrap('tx-tok-punct', eq)}${wrap('tx-tok-str', v)}`
      );
      const close = wrap('tx-tok-punct', m[5]);
      out += `${open}${tag}${attrsRaw ? coloredAttrs : attrs}${close}`;
    }
    lastIndex = m.index + m[0].length;
  }

  if (lastIndex < code.length) out += esc(code.slice(lastIndex));
  return out;
}

function highlightMarkdown(code: string): string {
  return code
    .split('\n')
    .map((line) => {
      if (/^#{1,6}\s/.test(line)) return wrap('tx-tok-heading', line);
      if (/^```/.test(line)) return wrap('tx-tok-keyword', line);
      if (/^>\s?/.test(line)) return wrap('tx-tok-comment', line);
      return tokenizeSinglePass(
        line,
        /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*]+\*)|(^[-*+]\s+\[[ xX]\]|^[-*+]\s|^\d+\.\s)|(\[[^\]]+\]\([^)]+\))/g,
        (m) => {
          if (m[1]) return 'tx-tok-str';
          if (m[2]) return 'tx-tok-tag';
          if (m[3]) return 'tx-tok-attr';
          if (m[4]) return 'tx-tok-keyword';
          if (m[5]) return 'tx-tok-fn';
          return null;
        }
      );
    })
    .join('\n');
}

function highlightCode(code: string, lang: HighlightLang): string {
  if (lang === 'json') {
    return tokenizeSinglePass(
      code,
      /("[^"]*")(?=\s*:)|("[^"]*")|\b(true|false|null)\b|\b(\d+(?:\.\d+)?)\b/g,
      (m) => {
        if (m[1]) return 'tx-tok-attr';
        if (m[2]) return 'tx-tok-str';
        if (m[3]) return 'tx-tok-keyword';
        if (m[4]) return 'tx-tok-num';
        return null;
      }
    );
  }

  if (lang === 'bash') {
    return tokenizeSinglePass(
      code,
      /(#[^\n]*)|("[^"]*"|'[^']*')|\b(npm|npx|node|git|ssh|curl|cd|export)\b|(--?[\w-]+)/g,
      (m) => {
        if (m[1]) return 'tx-tok-comment';
        if (m[2]) return 'tx-tok-str';
        if (m[3]) return 'tx-tok-keyword';
        if (m[4]) return 'tx-tok-attr';
        return null;
      }
    );
  }

  if (lang === 'css') {
    return tokenizeSinglePass(
      code,
      /(\/\*[\s\S]*?\*\/)|(@[\w-]+)|([\w-]+)(?=\s*:)|(#[0-9a-fA-F]{3,8}|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw)\b)/g,
      (m) => {
        if (m[1]) return 'tx-tok-comment';
        if (m[2]) return 'tx-tok-keyword';
        if (m[3]) return 'tx-tok-attr';
        if (m[4]) return 'tx-tok-num';
        return null;
      }
    );
  }

  if (lang === 'mermaid') {
    return tokenizeSinglePass(
      code,
      /("[^"]*")|\b(flowchart|graph|sequenceDiagram|stateDiagram-v2|participant|TD|LR|TB)\b|(-->\|[^|]*\||-->>|-->)/g,
      (m) => {
        if (m[1]) return 'tx-tok-str';
        if (m[2]) return 'tx-tok-keyword';
        if (m[3]) return 'tx-tok-punct';
        return null;
      }
    );
  }

  // TypeScript / TSX
  return tokenizeSinglePass(
    code,
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('[^']*'|"[^"]*"|`[^`]*`)|\b(import|export|from|const|let|var|function|return|async|await|type|interface|new|if|else|true|false|null|undefined)\b|\b([A-Z][A-Za-z0-9_]*)\b|\b(\d+(?:\.\d+)?)\b/g,
    (m) => {
      if (m[1]) return 'tx-tok-comment';
      if (m[2]) return 'tx-tok-str';
      if (m[3]) return 'tx-tok-keyword';
      if (m[4]) return 'tx-tok-fn';
      if (m[5]) return 'tx-tok-num';
      return null;
    }
  );
}

export function highlightSyntax(code: string, lang: HighlightLang): string {
  if (!code) return '';
  if (lang === 'html') return highlightHtml(code);
  if (lang === 'markdown') return highlightMarkdown(code);
  return highlightCode(code, lang);
}
