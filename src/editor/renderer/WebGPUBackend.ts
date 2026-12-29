import type { IRenderBackend, RenderMetrics, RenderScene } from './types';

interface GpuLikeDevice {
  createShaderModule(desc: { code: string }): unknown;
  createCommandEncoder(): {
    beginRenderPass(desc: unknown): {
      end(): void;
    };
    finish(): unknown;
  };
  queue: {
    submit(cmds: unknown[]): void;
  };
  destroy(): void;
}

interface GpuLikeContext {
  configure(desc: { device: GpuLikeDevice; format: string; alphaMode: string }): void;
  getCurrentTexture(): { createView(): unknown };
}

interface NavigatorWithGpu extends Navigator {
  gpu?: {
    requestAdapter(): Promise<{ requestDevice(): Promise<GpuLikeDevice> } | null>;
    getPreferredCanvasFormat(): string;
  };
}

const WGSL_RECT_SHADER = /* wgsl */ `
struct Uniforms { resolution: vec2<f32> };
@group(0) @binding(0) var<uniform> u: Uniforms;
struct VsOut { @builtin(position) pos: vec4<f32>, @location(0) color: vec4<f32> };
@vertex
fn vs_main(@location(0) unit: vec2<f32>, @location(1) rect: vec4<f32>, @location(2) color: vec4<f32>) -> VsOut {
  var out: VsOut;
  let p = rect.xy + unit * rect.zw;
  let clip = (p / u.resolution) * 2.0 - vec2<f32>(1.0, 1.0);
  out.pos = vec4<f32>(clip.x, -clip.y, 0.0, 1.0);
  out.color = color;
  return out;
}
@fragment
fn fs_main(@location(0) color: vec4<f32>) -> @location(0) vec4<f32> {
  return color;
}`;

export class WebGPUBackend implements IRenderBackend {
  public readonly kind = 'webgpu' as const;
  private device: GpuLikeDevice | null = null;
  private context: GpuLikeContext | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private lastFrameTs = 0;
  private smoothedFps = 120;

  public static isSupported(): boolean {
    return typeof navigator !== 'undefined' && Boolean((navigator as NavigatorWithGpu).gpu);
  }

  public async init(canvas: HTMLCanvasElement): Promise<boolean> {
    const nav = navigator as NavigatorWithGpu;
    if (!nav.gpu) return false;
    try {
      const adapter = await nav.gpu.requestAdapter();
      if (!adapter) return false;
      const device = await adapter.requestDevice();
      const ctx = canvas.getContext('webgpu') as unknown as GpuLikeContext | null;
      if (!ctx) return false;

      const format = nav.gpu.getPreferredCanvasFormat();
      ctx.configure({ device, format, alphaMode: 'premultiplied' });
      device.createShaderModule({ code: WGSL_RECT_SHADER });

      this.canvas = canvas;
      this.device = device;
      this.context = ctx;
      return true;
    } catch {
      return false;
    }
  }

  public resize(width: number, height: number, dpr: number): void {
    if (!this.canvas) return;
    const pixelW = Math.max(1, Math.floor(width * dpr));
    const pixelH = Math.max(1, Math.floor(height * dpr));
    if (this.canvas.width !== pixelW || this.canvas.height !== pixelH) {
      this.canvas.width = pixelW;
      this.canvas.height = pixelH;
    }
  }

  public uploadAtlas(_source: HTMLCanvasElement): void {
    // WebGPU atlas texture upload hook
  }

  public render(scene: RenderScene): RenderMetrics {
    const start = performance.now();
    if (this.device && this.context) {
      this.resize(scene.width, scene.height, scene.dpr);
      const encoder = this.device.createCommandEncoder();
      const view = this.context.getCurrentTexture().createView();
      const pass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view,
            clearValue: scene.clearColor,
            loadOp: 'clear',
            storeOp: 'store',
          },
        ],
      });
      pass.end();
      this.device.queue.submit([encoder.finish()]);
    }
    const end = performance.now();
    if (this.lastFrameTs > 0) {
      const dt = Math.max(1, end - this.lastFrameTs);
      this.smoothedFps = this.smoothedFps * 0.85 + Math.min(240, 1000 / dt) * 0.15;
    }
    this.lastFrameTs = end;

    return {
      backend: 'webgpu',
      fps: Math.round(this.smoothedFps),
      frameTimeMs: Number((end - start).toFixed(2)),
      drawCalls: 1,
      rectCount: scene.rects.length + scene.overlayRects.length,
      glyphCount: scene.glyphs.length,
      atlasUtilization: 0,
    };
  }

  public dispose(): void {
    if (this.device) {
      this.device.destroy();
      this.device = null;
    }
    this.context = null;
  }
}
