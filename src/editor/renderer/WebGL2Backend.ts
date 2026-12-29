import type { IRenderBackend, RectQuad, RenderMetrics, RenderScene } from './types';

const RECT_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_unit;
layout(location = 1) in vec4 a_rect;
layout(location = 2) in vec4 a_color;
uniform vec2 u_resolution;
out vec4 v_color;
void main() {
  vec2 pos = a_rect.xy + a_unit * a_rect.zw;
  vec2 clip = (pos / u_resolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_color = a_color;
}`;

const RECT_FS = `#version 300 es
precision highp float;
in vec4 v_color;
out vec4 outColor;
void main() {
  outColor = v_color;
}`;

const GLYPH_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_unit;
layout(location = 1) in vec4 a_rect;
layout(location = 2) in vec4 a_uv;
layout(location = 3) in vec4 a_color;
uniform vec2 u_resolution;
out vec2 v_uv;
out vec4 v_color;
void main() {
  vec2 pos = a_rect.xy + a_unit * a_rect.zw;
  vec2 clip = (pos / u_resolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = mix(a_uv.xy, a_uv.zw, a_unit);
  v_color = a_color;
}`;

const GLYPH_FS = `#version 300 es
precision highp float;
uniform sampler2D u_atlas;
in vec2 v_uv;
in vec4 v_color;
out vec4 outColor;
void main() {
  float alpha = texture(u_atlas, v_uv).a;
  outColor = vec4(v_color.rgb, v_color.a * alpha);
}`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

export class WebGL2Backend implements IRenderBackend {
  public readonly kind = 'webgl2' as const;
  private gl: WebGL2RenderingContext | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private rectProg: WebGLProgram | null = null;
  private glyphProg: WebGLProgram | null = null;
  private rectVao: WebGLVertexArrayObject | null = null;
  private glyphVao: WebGLVertexArrayObject | null = null;
  private unitVbo: WebGLBuffer | null = null;
  private rectInstanceVbo: WebGLBuffer | null = null;
  private glyphInstanceVbo: WebGLBuffer | null = null;
  private atlasTex: WebGLTexture | null = null;
  private rectResLoc: WebGLUniformLocation | null = null;
  private glyphResLoc: WebGLUniformLocation | null = null;
  private rectFloatBuf = new Float32Array(8 * 2048);
  private glyphFloatBuf = new Float32Array(12 * 8192);
  private lastFrameTs = 0;
  private smoothedFps = 60;

  public async init(canvas: HTMLCanvasElement): Promise<boolean> {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (!gl) return false;
    this.gl = gl;

    this.rectProg = createProgram(gl, RECT_VS, RECT_FS);
    this.glyphProg = createProgram(gl, GLYPH_VS, GLYPH_FS);
    if (!this.rectProg || !this.glyphProg) return false;

    this.rectResLoc = gl.getUniformLocation(this.rectProg, 'u_resolution');
    this.glyphResLoc = gl.getUniformLocation(this.glyphProg, 'u_resolution');

    const unitQuad = new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]);
    this.unitVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.unitVbo);
    gl.bufferData(gl.ARRAY_BUFFER, unitQuad, gl.STATIC_DRAW);

    // Rect VAO (stride: 8 floats = 32 bytes)
    this.rectVao = gl.createVertexArray();
    this.rectInstanceVbo = gl.createBuffer();
    gl.bindVertexArray(this.rectVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.unitVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.rectInstanceVbo);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
    gl.vertexAttribDivisor(2, 1);

    // Glyph VAO (stride: 12 floats = 48 bytes)
    this.glyphVao = gl.createVertexArray();
    this.glyphInstanceVbo = gl.createBuffer();
    gl.bindVertexArray(this.glyphVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.unitVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.glyphInstanceVbo);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 48, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 48, 16);
    gl.vertexAttribDivisor(2, 1);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 48, 32);
    gl.vertexAttribDivisor(3, 1);

    gl.bindVertexArray(null);

    this.atlasTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }

  public resize(width: number, height: number, dpr: number): void {
    if (!this.canvas || !this.gl) return;
    const pixelW = Math.max(1, Math.floor(width * dpr));
    const pixelH = Math.max(1, Math.floor(height * dpr));
    if (this.canvas.width !== pixelW || this.canvas.height !== pixelH) {
      this.canvas.width = pixelW;
      this.canvas.height = pixelH;
    }
    this.gl.viewport(0, 0, pixelW, pixelH);
  }

  public uploadAtlas(source: HTMLCanvasElement): void {
    if (!this.gl || !this.atlasTex) return;
    this.gl.bindTexture(this.gl.TEXTURE_2D, this.atlasTex);
    this.gl.texImage2D(
      this.gl.TEXTURE_2D,
      0,
      this.gl.RGBA,
      this.gl.RGBA,
      this.gl.UNSIGNED_BYTE,
      source
    );
  }

  private drawRectBatch(rects: RectQuad[], width: number, height: number): number {
    const gl = this.gl;
    if (!gl || !this.rectProg || !this.rectVao || !this.rectInstanceVbo || rects.length === 0) {
      return 0;
    }
    const needed = rects.length * 8;
    if (needed > this.rectFloatBuf.length) {
      this.rectFloatBuf = new Float32Array(Math.ceil(needed * 1.5));
    }
    let idx = 0;
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      this.rectFloatBuf[idx++] = r.x;
      this.rectFloatBuf[idx++] = r.y;
      this.rectFloatBuf[idx++] = r.w;
      this.rectFloatBuf[idx++] = r.h;
      this.rectFloatBuf[idx++] = r.color.r;
      this.rectFloatBuf[idx++] = r.color.g;
      this.rectFloatBuf[idx++] = r.color.b;
      this.rectFloatBuf[idx++] = r.color.a;
    }

    gl.useProgram(this.rectProg);
    gl.uniform2f(this.rectResLoc, width, height);
    gl.bindVertexArray(this.rectVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.rectInstanceVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.rectFloatBuf.subarray(0, needed), gl.DYNAMIC_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, rects.length);
    return 1;
  }

  public render(scene: RenderScene): RenderMetrics {
    const start = performance.now();
    const gl = this.gl;
    let drawCalls = 0;

    if (gl) {
      this.resize(scene.width, scene.height, scene.dpr);
      const c = scene.clearColor;
      gl.clearColor(c.r, c.g, c.b, c.a);
      gl.clear(gl.COLOR_BUFFER_BIT);

      drawCalls += this.drawRectBatch(scene.rects, scene.width, scene.height);

      if (scene.glyphs.length > 0 && this.glyphProg && this.glyphVao && this.glyphInstanceVbo) {
        const needed = scene.glyphs.length * 12;
        if (needed > this.glyphFloatBuf.length) {
          this.glyphFloatBuf = new Float32Array(Math.ceil(needed * 1.5));
        }
        let idx = 0;
        for (let i = 0; i < scene.glyphs.length; i++) {
          const g = scene.glyphs[i];
          this.glyphFloatBuf[idx++] = g.x;
          this.glyphFloatBuf[idx++] = g.y;
          this.glyphFloatBuf[idx++] = g.w;
          this.glyphFloatBuf[idx++] = g.h;
          this.glyphFloatBuf[idx++] = g.u0;
          this.glyphFloatBuf[idx++] = g.v0;
          this.glyphFloatBuf[idx++] = g.u1;
          this.glyphFloatBuf[idx++] = g.v1;
          this.glyphFloatBuf[idx++] = g.color.r;
          this.glyphFloatBuf[idx++] = g.color.g;
          this.glyphFloatBuf[idx++] = g.color.b;
          this.glyphFloatBuf[idx++] = g.color.a;
        }
        gl.useProgram(this.glyphProg);
        gl.uniform2f(this.glyphResLoc, scene.width, scene.height);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.atlasTex);
        gl.bindVertexArray(this.glyphVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.glyphInstanceVbo);
        gl.bufferData(gl.ARRAY_BUFFER, this.glyphFloatBuf.subarray(0, needed), gl.DYNAMIC_DRAW);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, scene.glyphs.length);
        drawCalls += 1;
      }

      drawCalls += this.drawRectBatch(scene.overlayRects, scene.width, scene.height);
    }

    const end = performance.now();
    if (this.lastFrameTs > 0) {
      const dt = Math.max(1, end - this.lastFrameTs);
      const instantFps = Math.min(240, 1000 / dt);
      this.smoothedFps = this.smoothedFps * 0.85 + instantFps * 0.15;
    }
    this.lastFrameTs = end;

    return {
      backend: 'webgl2',
      fps: Math.round(this.smoothedFps),
      frameTimeMs: Number((end - start).toFixed(2)),
      drawCalls,
      rectCount: scene.rects.length + scene.overlayRects.length,
      glyphCount: scene.glyphs.length,
      atlasUtilization: 0,
    };
  }

  public dispose(): void {
    const gl = this.gl;
    if (!gl) return;
    if (this.rectProg) gl.deleteProgram(this.rectProg);
    if (this.glyphProg) gl.deleteProgram(this.glyphProg);
    if (this.rectVao) gl.deleteVertexArray(this.rectVao);
    if (this.glyphVao) gl.deleteVertexArray(this.glyphVao);
    if (this.unitVbo) gl.deleteBuffer(this.unitVbo);
    if (this.rectInstanceVbo) gl.deleteBuffer(this.rectInstanceVbo);
    if (this.glyphInstanceVbo) gl.deleteBuffer(this.glyphInstanceVbo);
    if (this.atlasTex) gl.deleteTexture(this.atlasTex);
    this.gl = null;
  }
}
