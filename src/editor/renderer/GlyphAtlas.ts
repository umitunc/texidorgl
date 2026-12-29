export interface AtlasGlyphEntry {
  u0: number;
  v0: number;
  u1: number;
  v1: number;
  width: number;
  height: number;
  advance: number;
}

export class GlyphAtlas {
  public readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly size: number;
  private readonly cache = new Map<string, AtlasGlyphEntry>();
  private cursorX = 2;
  private cursorY = 2;
  private shelfHeight = 0;
  private dirty = true;
  private usedPixels = 0;

  constructor(size = 1024) {
    this.size = size;
    this.canvas = document.createElement('canvas');
    this.canvas.width = size;
    this.canvas.height = size;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: false });
  }

  public isDirty(): boolean {
    return this.dirty;
  }

  public clearDirty(): void {
    this.dirty = false;
  }

  public getUtilization(): number {
    return Math.min(1, this.usedPixels / (this.size * this.size));
  }

  public getGlyph(
    char: string,
    fontSize: number,
    fontWeight = 400,
    italic = false,
    mono = false,
    dpr = 1
  ): AtlasGlyphEntry {
    const scale = Math.min(2, Math.max(1, Math.round(dpr)));
    const key = `${char}|${fontSize}|${fontWeight}|${italic ? 1 : 0}|${mono ? 1 : 0}|${scale}`;
    const existing = this.cache.get(key);
    if (existing) return existing;

    const family = mono
      ? '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
      : 'Inter, system-ui, -apple-system, sans-serif';
    const fontStr = `${italic ? 'italic ' : ''}${fontWeight} ${fontSize * scale}px ${family}`;

    const ctx = this.ctx;
    if (!ctx) {
      const fallback: AtlasGlyphEntry = {
        u0: 0,
        v0: 0,
        u1: 0,
        v1: 0,
        width: fontSize * 0.6,
        height: fontSize * 1.2,
        advance: fontSize * 0.6,
      };
      this.cache.set(key, fallback);
      return fallback;
    }

    ctx.font = fontStr;
    const metrics = ctx.measureText(char);
    const advPx = Math.max(4, Math.ceil(metrics.width));
    const pad = 2;
    const cellW = advPx + pad * 2;
    const cellH = Math.ceil(fontSize * scale * 1.4) + pad * 2;

    if (this.cursorX + cellW >= this.size - 2) {
      this.cursorX = 2;
      this.cursorY += this.shelfHeight + 2;
      this.shelfHeight = 0;
    }

    if (this.cursorY + cellH >= this.size - 2) {
      this.reset();
    }

    ctx.save();
    ctx.font = fontStr;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffffff';
    ctx.clearRect(this.cursorX, this.cursorY, cellW, cellH);
    ctx.fillText(char, this.cursorX + pad, this.cursorY + pad + Math.round(fontSize * scale * 0.12));
    ctx.restore();

    const entry: AtlasGlyphEntry = {
      u0: this.cursorX / this.size,
      v0: this.cursorY / this.size,
      u1: (this.cursorX + cellW) / this.size,
      v1: (this.cursorY + cellH) / this.size,
      width: cellW / scale,
      height: cellH / scale,
      advance: metrics.width / scale,
    };

    this.cursorX += cellW + 2;
    this.shelfHeight = Math.max(this.shelfHeight, cellH);
    this.usedPixels += cellW * cellH;
    this.dirty = true;
    this.cache.set(key, entry);
    return entry;
  }

  public reset(): void {
    this.cache.clear();
    this.cursorX = 2;
    this.cursorY = 2;
    this.shelfHeight = 0;
    this.usedPixels = 0;
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.size, this.size);
    }
    this.dirty = true;
  }
}
