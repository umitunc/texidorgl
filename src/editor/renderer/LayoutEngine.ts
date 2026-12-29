import type { GlyphAtlas } from './GlyphAtlas';
import type { GlyphQuad, LayoutBlockBox, LayoutLine, RectQuad, RgbaColor } from './types';

export interface LayoutInputBlock {
  id: string;
  type: string;
  text: string;
  level?: number;
}

export class LayoutEngine {
  private boxes: LayoutBlockBox[] = [];

  public compute(
    blocks: LayoutInputBlock[],
    maxWidth: number,
    paddingX: number,
    paddingY: number,
    atlas: GlyphAtlas,
    dpr: number
  ): LayoutBlockBox[] {
    const contentWidth = Math.max(120, maxWidth - paddingX * 2);
    const result: LayoutBlockBox[] = [];
    let cursorY = paddingY;

    for (const block of blocks) {
      const fontSize =
        block.type === 'heading'
          ? Math.max(16, 30 - (block.level ?? 1) * 3)
          : block.type === 'codeBlock' || block.type === 'mermaid'
            ? 13
            : 15;
      const fontWeight = block.type === 'heading' ? 700 : 400;
      const italic = block.type === 'blockquote';
      const mono = block.type === 'codeBlock' || block.type === 'mermaid';
      const lineHeight = Math.round(fontSize * 1.55);

      const lines: LayoutLine[] = [];
      const rawText = block.text || ' ';
      let lineStart = 0;
      let lineWidth = 0;
      let lineText = '';
      const startY = cursorY;

      for (let i = 0; i < rawText.length; i++) {
        const ch = rawText[i];
        if (ch === '\n') {
          lines.push({
            blockId: block.id,
            text: lineText,
            startOffset: lineStart,
            endOffset: i,
            x: paddingX,
            y: cursorY,
            width: lineWidth,
            height: lineHeight,
            fontSize,
            fontWeight,
            italic,
            mono,
          });
          cursorY += lineHeight;
          lineStart = i + 1;
          lineWidth = 0;
          lineText = '';
          continue;
        }

        const glyph = atlas.getGlyph(ch, fontSize, fontWeight, italic, mono, dpr);
        if (lineWidth + glyph.advance > contentWidth && lineText.length > 0) {
          lines.push({
            blockId: block.id,
            text: lineText,
            startOffset: lineStart,
            endOffset: i,
            x: paddingX,
            y: cursorY,
            width: lineWidth,
            height: lineHeight,
            fontSize,
            fontWeight,
            italic,
            mono,
          });
          cursorY += lineHeight;
          lineStart = i;
          lineWidth = glyph.advance;
          lineText = ch;
        } else {
          lineWidth += glyph.advance;
          lineText += ch;
        }
      }

      lines.push({
        blockId: block.id,
        text: lineText,
        startOffset: lineStart,
        endOffset: rawText.length,
        x: paddingX,
        y: cursorY,
        width: lineWidth,
        height: lineHeight,
        fontSize,
        fontWeight,
        italic,
        mono,
      });
      cursorY += lineHeight + 10;

      result.push({
        blockId: block.id,
        x: paddingX,
        y: startY,
        width: contentWidth,
        height: cursorY - startY - 10,
        lines,
      });
    }

    this.boxes = result;
    return result;
  }

  public buildSceneQuads(
    boxes: LayoutBlockBox[],
    atlas: GlyphAtlas,
    dpr: number,
    textColor: RgbaColor,
    activeBlockId: string | null,
    accentColor: RgbaColor,
    scrollY: number,
    viewportHeight: number
  ): { rects: RectQuad[]; glyphs: GlyphQuad[] } {
    const rects: RectQuad[] = [];
    const glyphs: GlyphQuad[] = [];

    for (const box of boxes) {
      const top = box.y - scrollY;
      const bottom = top + box.height;
      if (bottom < -40 || top > viewportHeight + 40) continue;

      if (box.blockId === activeBlockId) {
        rects.push({
          x: Math.max(4, box.x - 10),
          y: top - 2,
          w: 3,
          h: Math.max(18, box.height + 4),
          color: accentColor,
        });
      }

      for (const line of box.lines) {
        const ly = line.y - scrollY;
        if (ly + line.height < -20 || ly > viewportHeight + 20) continue;
        let cx = line.x;
        for (let i = 0; i < line.text.length; i++) {
          const ch = line.text[i];
          const g = atlas.getGlyph(ch, line.fontSize, line.fontWeight, line.italic, line.mono, dpr);
          if (ch !== ' ' && ch !== '\t') {
            glyphs.push({
              x: cx,
              y: ly,
              w: g.width,
              h: g.height,
              u0: g.u0,
              v0: g.v0,
              u1: g.u1,
              v1: g.v1,
              color: textColor,
            });
          }
          cx += g.advance;
        }
      }
    }

    return { rects, glyphs };
  }

  public hitTest(x: number, y: number): { blockId: string; offset: number } | null {
    for (const box of this.boxes) {
      if (y >= box.y && y <= box.y + box.height + 10) {
        for (const line of box.lines) {
          if (y >= line.y && y <= line.y + line.height) {
            const ratio = line.width > 0 ? Math.max(0, Math.min(1, (x - line.x) / line.width)) : 0;
            const offset = line.startOffset + Math.round(ratio * line.text.length);
            return { blockId: box.blockId, offset };
          }
        }
        return { blockId: box.blockId, offset: 0 };
      }
    }
    return null;
  }
}
