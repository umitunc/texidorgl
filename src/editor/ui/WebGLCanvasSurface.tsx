import React, { useEffect, useRef, useState } from 'react';
import type { TexidorBlock } from '../core/types';
import {
  GlyphAtlas,
  LayoutEngine,
  parseCssColor,
  WebGL2Backend,
  WebGPUBackend,
  type IRenderBackend,
  type RenderBackendKind,
  type RenderMetrics,
} from '../renderer';

export interface WebGLCanvasSurfaceProps {
  blocks: TexidorBlock[];
  activeBlockId: string | null;
  preferredBackend?: 'webgl2' | 'webgpu';
  isDark: boolean;
  onSelectBlock?: (blockId: string) => void;
  onMetrics?: (metrics: RenderMetrics) => void;
}

export const WebGLCanvasSurface: React.FC<WebGLCanvasSurfaceProps> = ({
  blocks,
  activeBlockId,
  preferredBackend = 'webgl2',
  isDark,
  onSelectBlock,
  onMetrics,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const atlasRef = useRef<GlyphAtlas | null>(null);
  const layoutRef = useRef<LayoutEngine>(new LayoutEngine());
  const backendRef = useRef<IRenderBackend | null>(null);
  const scrollYRef = useRef<number>(0);
  const [metrics, setMetrics] = useState<RenderMetrics>({
    backend: 'webgl2',
    fps: 60,
    frameTimeMs: 0.4,
    drawCalls: 2,
    rectCount: 0,
    glyphCount: 0,
    atlasUtilization: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;

    const setup = async () => {
      backendRef.current?.dispose();
      let backend: IRenderBackend | null = null;
      let initialized = false;

      if (preferredBackend === 'webgpu' && WebGPUBackend.isSupported()) {
        const gpuBackend = new WebGPUBackend();
        initialized = await gpuBackend.init(canvas);
        if (initialized) backend = gpuBackend;
      }

      if (!initialized) {
        const glBackend = new WebGL2Backend();
        initialized = await glBackend.init(canvas);
        if (initialized) backend = glBackend;
      }

      if (!disposed) {
        backendRef.current = backend;
        if (!atlasRef.current) {
          atlasRef.current = new GlyphAtlas(1024);
        }
      }
    };

    void setup();
    return () => {
      disposed = true;
      backendRef.current?.dispose();
      backendRef.current = null;
    };
  }, [preferredBackend]);

  useEffect(() => {
    let rafId = 0;

    const drawFrame = () => {
      const container = containerRef.current;
      const backend = backendRef.current;
      const atlas = atlasRef.current;
      if (container && backend && atlas) {
        const width = Math.max(300, container.clientWidth);
        const height = Math.max(320, container.clientHeight);
        const dpr = Math.min(2, window.devicePixelRatio || 1);

        const boxes = layoutRef.current.compute(
          blocks.map((b) => ({
            id: b.id,
            type: b.type,
            text: b.type === 'mermaid' ? `[Mermaid] ${b.mermaidCode || ''}` : b.text || ' ',
            level: b.level,
          })),
          width,
          28,
          24,
          atlas,
          dpr
        );

        if (atlas.isDirty()) {
          backend.uploadAtlas(atlas.canvas);
          atlas.clearDirty();
        }

        const textColor = parseCssColor(isDark ? '#eef2ff' : '#0f172a', 1);
        const accentColor = parseCssColor('#6366f1', 1);
        const clearColor = parseCssColor(isDark ? '#0b0d14' : '#ffffff', 1);

        const { rects, glyphs } = layoutRef.current.buildSceneQuads(
          boxes,
          atlas,
          dpr,
          textColor,
          activeBlockId,
          accentColor,
          scrollYRef.current,
          height
        );

        const frameMetrics = backend.render({
          width,
          height,
          dpr,
          clearColor,
          rects,
          glyphs,
          overlayRects: [],
        });
        frameMetrics.atlasUtilization = Math.round(atlas.getUtilization() * 100);
        setMetrics(frameMetrics);
        onMetrics?.(frameMetrics);
      }
      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [blocks, activeBlockId, isDark, onMetrics]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top + scrollYRef.current;
    const hit = layoutRef.current.hitTest(x, y);
    if (hit && onSelectBlock) {
      onSelectBlock(hit.blockId);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    scrollYRef.current = Math.max(0, scrollYRef.current + e.deltaY * 0.65);
  };

  const backendBadge: RenderBackendKind = metrics.backend;

  return (
    <div ref={containerRef} className="tx-webgl-stage">
      <div className="tx-webgl-hud">
        <span className="tx-badge">
          <span className="tx-dot" />
          {backendBadge.toUpperCase()}
        </span>
        <span className="tx-badge">{metrics.fps} FPS</span>
        <span className="tx-badge">{metrics.glyphCount} glyphs</span>
        <span className="tx-badge">{metrics.drawCalls} draw calls</span>
      </div>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        onWheel={handleWheel}
        style={{ width: '100%', height: '100%', display: 'block', cursor: 'text' }}
      />
    </div>
  );
};
