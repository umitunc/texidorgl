export type BlockType =
  | 'paragraph'
  | 'heading'
  | 'blockquote'
  | 'bulletList'
  | 'orderedList'
  | 'taskList'
  | 'codeBlock'
  | 'table'
  | 'image'
  | 'mermaid'
  | 'divider'
  | 'htmlSection';

export type TextAlign = 'left' | 'center' | 'right' | 'justify';

export interface TableCellData {
  id: string;
  html: string;
  header?: boolean;
}

export interface TexidorBlock {
  id: string;
  type: BlockType;
  /** Semantic rich inline HTML for text-bearing blocks */
  html: string;
  /** Plain text mirror for WebGL2 layout, search, and MCP */
  text: string;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  align?: TextAlign;
  checked?: boolean;
  language?: string;
  src?: string;
  alt?: string;
  caption?: string;
  width?: string;
  mermaidCode?: string;
  rows?: TableCellData[][];
  className?: string;
  inlineStyle?: string;
}

export interface TexidorDocument {
  id: string;
  title: string;
  /** Preserved W3C <style> CSS from imported HTML pages */
  customCss: string;
  blocks: TexidorBlock[];
  updatedAt: number;
}

export interface DocumentStats {
  words: number;
  characters: number;
  blocks: number;
  readingTimeMin: number;
}

export interface SelectionState {
  blockId: string;
  startOffset: number;
  endOffset: number;
  selectedText: string;
}

export interface AiDiffProposal {
  id: string;
  blockId: string;
  prompt: string;
  originalText: string;
  proposedText: string;
  proposedHtml: string;
  status: 'streaming' | 'ready' | 'accepted' | 'rejected';
  source: 'local-mcp' | 'custom-ai' | 'builtin';
}

export interface SlashCommandItem {
  id: string;
  label: string;
  description: string;
  keywords: string[];
  icon?: string;
  action: (ctx: { blockId: string; insertBlock: (block: Partial<TexidorBlock>) => void }) => void;
}

export interface ToolbarActionItem {
  id: string;
  label: string;
  title?: string;
  group?: 'format' | 'insert' | 'plugin';
  onClick: () => void;
}

export interface TexidorPlugin {
  name: string;
  version?: string;
  slashItems?: SlashCommandItem[];
  toolbarItems?: ToolbarActionItem[];
  onInit?: (api: TexidorPluginApi) => void;
  onDocumentChange?: (doc: TexidorDocument) => void;
  onDestroy?: () => void;
}

export interface TexidorPluginApi {
  getDocument: () => TexidorDocument;
  updateBlock: (blockId: string, patch: Partial<TexidorBlock>) => void;
  insertBlockAfter: (afterBlockId: string | null, block: Partial<TexidorBlock>) => TexidorBlock;
  deleteBlock: (blockId: string) => void;
  executeCommand: (name: string, payload?: unknown) => void;
}

let blockCounter = 0;
export function createBlockId(prefix = 'blk'): string {
  blockCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${blockCounter.toString(36)}`;
}

export function stripHtmlToText(html: string): string {
  if (!html) return '';
  if (typeof document !== 'undefined') {
    const el = document.createElement('div');
    el.innerHTML = html;
    return (el.textContent || el.innerText || '').replace(/\u00a0/g, ' ');
  }
  return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
