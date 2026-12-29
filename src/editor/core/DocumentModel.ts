import {
  createBlockId,
  escapeHtml,
  stripHtmlToText,
  type DocumentStats,
  type TexidorBlock,
  type TexidorDocument,
} from './types';

export type DocListener = (doc: TexidorDocument) => void;

export class DocumentModel {
  private doc: TexidorDocument;
  private undoStack: TexidorDocument[] = [];
  private redoStack: TexidorDocument[] = [];
  private readonly maxHistory = 100;
  private readonly listeners = new Set<DocListener>();

  constructor(initial?: Partial<TexidorDocument>) {
    const blocks =
      initial?.blocks && initial.blocks.length > 0
        ? initial.blocks.map((b) => this.normalizeBlock(b))
        : [this.createBlock({ type: 'paragraph', html: '', text: '' })];

    this.doc = {
      id: initial?.id || createBlockId('doc'),
      title: initial?.title || 'Untitled Document',
      customCss: initial?.customCss || '',
      blocks,
      updatedAt: Date.now(),
    };
  }

  public normalizeBlock(partial: Partial<TexidorBlock>): TexidorBlock {
    const type = partial.type || 'paragraph';
    const html =
      partial.html !== undefined
        ? partial.html
        : partial.text !== undefined
          ? escapeHtml(partial.text)
          : '';
    const text =
      partial.text !== undefined
        ? partial.text
        : type === 'mermaid'
          ? partial.mermaidCode || ''
          : stripHtmlToText(html);

    return {
      id: partial.id || createBlockId(),
      type,
      html,
      text,
      level: partial.level,
      align: partial.align,
      checked: partial.checked,
      language: partial.language,
      src: partial.src,
      alt: partial.alt,
      caption: partial.caption,
      width: partial.width,
      mermaidCode: partial.mermaidCode,
      rows: partial.rows,
      className: partial.className,
      inlineStyle: partial.inlineStyle,
    };
  }

  public createBlock(partial: Partial<TexidorBlock>): TexidorBlock {
    return this.normalizeBlock(partial);
  }

  public getDocument(): TexidorDocument {
    return this.doc;
  }

  public subscribe(listener: DocListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.doc);
    }
  }

  private pushUndo(): void {
    this.undoStack.push(structuredClone(this.doc));
    if (this.undoStack.length > this.maxHistory) {
      this.undoStack.shift();
    }
    this.redoStack = [];
  }

  public replaceDocument(next: TexidorDocument, recordHistory = true): void {
    if (recordHistory) this.pushUndo();
    const blocks =
      next.blocks.length > 0
        ? next.blocks.map((b) => this.normalizeBlock(b))
        : [this.createBlock({ type: 'paragraph', html: '', text: '' })];
    this.doc = {
      ...next,
      blocks,
      updatedAt: Date.now(),
    };
    this.emit();
  }

  public setCustomCss(css: string): void {
    this.pushUndo();
    this.doc = { ...this.doc, customCss: css, updatedAt: Date.now() };
    this.emit();
  }

  public updateBlock(blockId: string, patch: Partial<TexidorBlock>, recordHistory = true): void {
    const idx = this.doc.blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    if (recordHistory) this.pushUndo();

    const prev = this.doc.blocks[idx];
    const merged: TexidorBlock = { ...prev, ...patch };
    if (patch.html !== undefined && patch.text === undefined) {
      merged.text = stripHtmlToText(patch.html);
    } else if (patch.text !== undefined && patch.html === undefined && merged.type !== 'mermaid') {
      merged.html = escapeHtml(patch.text);
    } else if (patch.mermaidCode !== undefined) {
      merged.text = patch.mermaidCode;
    }

    const nextBlocks = [...this.doc.blocks];
    nextBlocks[idx] = merged;
    this.doc = { ...this.doc, blocks: nextBlocks, updatedAt: Date.now() };
    this.emit();
  }

  public insertBlockAfter(afterBlockId: string | null, partial: Partial<TexidorBlock>): TexidorBlock {
    this.pushUndo();
    const block = this.createBlock(partial);
    const nextBlocks = [...this.doc.blocks];
    if (!afterBlockId) {
      nextBlocks.push(block);
    } else {
      const idx = nextBlocks.findIndex((b) => b.id === afterBlockId);
      if (idx === -1) nextBlocks.push(block);
      else nextBlocks.splice(idx + 1, 0, block);
    }
    this.doc = { ...this.doc, blocks: nextBlocks, updatedAt: Date.now() };
    this.emit();
    return block;
  }

  public deleteBlock(blockId: string): void {
    if (this.doc.blocks.length <= 1) {
      this.updateBlock(blockId, { type: 'paragraph', html: '', text: '' });
      return;
    }
    this.pushUndo();
    const nextBlocks = this.doc.blocks.filter((b) => b.id !== blockId);
    this.doc = { ...this.doc, blocks: nextBlocks, updatedAt: Date.now() };
    this.emit();
  }

  public moveBlock(blockId: string, direction: 'up' | 'down'): void {
    const idx = this.doc.blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    const target = direction === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= this.doc.blocks.length) return;
    this.pushUndo();
    const nextBlocks = [...this.doc.blocks];
    const [item] = nextBlocks.splice(idx, 1);
    nextBlocks.splice(target, 0, item);
    this.doc = { ...this.doc, blocks: nextBlocks, updatedAt: Date.now() };
    this.emit();
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  public undo(): boolean {
    const prev = this.undoStack.pop();
    if (!prev) return false;
    this.redoStack.push(structuredClone(this.doc));
    this.doc = prev;
    this.emit();
    return true;
  }

  public redo(): boolean {
    const next = this.redoStack.pop();
    if (!next) return false;
    this.undoStack.push(structuredClone(this.doc));
    this.doc = next;
    this.emit();
    return true;
  }

  public findAndReplace(
    query: string,
    replacement: string,
    options: { caseSensitive?: boolean; useRegex?: boolean } = {}
  ): number {
    if (!query) return 0;
    const flags = options.caseSensitive ? 'g' : 'gi';
    const pattern = options.useRegex
      ? new RegExp(query, flags)
      : new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);

    let count = 0;
    const nextBlocks = this.doc.blocks.map((block) => {
      if (block.type === 'divider' || block.type === 'image') return block;
      if (block.type === 'mermaid' && block.mermaidCode) {
        const matches = block.mermaidCode.match(pattern);
        if (!matches) return block;
        count += matches.length;
        const updated = block.mermaidCode.replace(pattern, replacement);
        return { ...block, mermaidCode: updated, text: updated };
      }
      const matches = block.text.match(pattern);
      if (!matches) return block;
      count += matches.length;
      const updatedText = block.text.replace(pattern, replacement);
      const updatedHtml = block.html.replace(pattern, replacement);
      return { ...block, text: updatedText, html: updatedHtml };
    });

    if (count > 0) {
      this.pushUndo();
      this.doc = { ...this.doc, blocks: nextBlocks, updatedAt: Date.now() };
      this.emit();
    }
    return count;
  }

  public getStats(): DocumentStats {
    let words = 0;
    let characters = 0;
    for (const block of this.doc.blocks) {
      const t = (block.text || '').trim();
      characters += t.length;
      if (t.length > 0) {
        words += t.split(/\s+/).filter(Boolean).length;
      }
    }
    return {
      words,
      characters,
      blocks: this.doc.blocks.length,
      readingTimeMin: Math.max(1, Math.ceil(words / 200)),
    };
  }
}
