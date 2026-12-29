export type RenderBackendKind = 'webgl2' | 'webgpu' | 'canvas2d';

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface RectQuad {
  x: number;
  y: number;
  w: number;
  h: number;
  color: RgbaColor;
}

export interface GlyphQuad {
  x: number;
  y: number;
  w: number;
  h: number;
  u0: number;
  v0: number;
  u1: number;
  v1: number;
  color: RgbaColor;
}

export interface RenderScene {
  width: number;
  height: number;
  dpr: number;
  clearColor: RgbaColor;
  rects: RectQuad[];
  glyphs: GlyphQuad[];
  overlayRects: RectQuad[];
}

export interface RenderMetrics {
  backend: RenderBackendKind;
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  rectCount: number;
  glyphCount: number;
  atlasUtilization: number;
}

export interface IRenderBackend {
  readonly kind: RenderBackendKind;
  init(canvas: HTMLCanvasElement): Promise<boolean>;
  resize(width: number, height: number, dpr: number): void;
  uploadAtlas(source: HTMLCanvasElement): void;
  render(scene: RenderScene): RenderMetrics;
  dispose(): void;
}

export interface LayoutLine {
  blockId: string;
  text: string;
  startOffset: number;
  endOffset: number;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontWeight: number;
  italic: boolean;
  mono: boolean;
}

export interface LayoutBlockBox {
  blockId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  lines: LayoutLine[];
}

export function parseCssColor(hex: string, alpha = 1): RgbaColor {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return { r, g, b, a: alpha };
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const a = clean.length === 8 ? parseInt(clean.slice(6, 8), 16) / 255 : alpha;
    return { r, g, b, a };
  }
  return { r: 0.9, g: 0.92, b: 0.96, a: alpha };
}
