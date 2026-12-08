import { HERO_CONFIG as C } from "../../config";
import {
  autoTarget,
  createState,
  pack,
  step,
  type LiquidState,
  type Vec,
} from "./physics";
import { FRAG, VERT } from "./shader";
import { drawWordmark } from "./text-texture";

export interface LiquidRendererOptions {
  canvas: HTMLCanvasElement;
  host: HTMLElement; // the hero <section>; receives pointer events
  fontFamily: string; // computed font-family of the h1 wordmark
  reducedMotion: boolean;
  onContextLost: () => void;
}
export interface LiquidRenderer {
  refreshColors(): void;
  redrawWordmark(): void;
  destroy(): void;
}

const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.trim().replace("#", "");
  const n = parseInt(
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h,
    16
  );
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

function compile(
  gl: WebGL2RenderingContext,
  type: number,
  src: string
): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    if (process.env.NODE_ENV !== "production") console.error(gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function createLiquidRenderer(o: LiquidRendererOptions): LiquidRenderer | null {
  const { canvas, host } = o;
  const gl = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
  });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!vs || !fs || !program) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    if (program) gl.deleteProgram(program);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  // full-screen triangle
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  const posLoc = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const U = (n: string) => gl.getUniformLocation(program, n);
  const uRes = U("uRes"),
    uTime = U("uTime"),
    uBlobs = U("uBlobs"),
    uShadowBlobs = U("uShadowBlobs"),
    uDrops = U("uDrops");

  const maxTexSize = Math.min(
    (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) || 4096,
    4096
  );

  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  // Exact 1:1 texel-to-pixel linear filtering avoids mipmap softening on crisp typography
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(U("uText"), 0);

  const textCanvas = document.createElement("canvas");
  const blobs = new Float32Array(C.chainLength * 3);
  const shadowBlobs = new Float32Array(C.chainLength * 3);
  const drops = new Float32Array(C.dropCount * 3);

  let renderScale = 1;
  let aspect = 1;
  let lastCssW = 0;
  let lastCssH = 0;
  let lastNativeW = 0;
  let lastNativeH = 0;
  let state: LiquidState | null = null;
  let pointer: Vec | null = null;
  let lastMove = -1e9;
  let raf = 0,
    running = false,
    visible = true,
    last = 0;
  let frames = 0,
    acc = 0;

  const refreshColors = () => {
    const cs = getComputedStyle(host);
    const set = (u: string, v: string, fallback: string) =>
      gl.uniform3fv(U(u), hexToRgb(cs.getPropertyValue(v).trim() || fallback));
    set("uBg", "--hero-bg", "#0b0b0c");
    set("uInk", "--hero-ink", "#f4f4f1");
    set("uC1", "--hero-liquid-1", "#ff1f8e");
    set("uC2", "--hero-liquid-2", "#ff6a00");
    set("uC3", "--hero-liquid-3", "#1b2bff");
    set("uC4", "--hero-liquid-4", "#3a1f8f");
    if (o.reducedMotion) renderStatic();
  };

  const draw = () => {
    if (!state) return;
    pack(state, 1, blobs, drops, shadowBlobs);
    gl.uniform1f(uTime, state.time);
    gl.uniform3fv(uBlobs, blobs);
    gl.uniform3fv(uShadowBlobs, shadowBlobs);
    gl.uniform3fv(uDrops, drops);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  function renderStatic() {
    state = createState(aspect);
    for (let i = 0; i < 90; i++) step(state, 1 / 60, { x: aspect * 0.58, y: 0.5 });
    draw();
  }

  const uploadWordmark = (tw: number, th: number) => {
    if (tw <= 0 || th <= 0) return;
    let clampedW = tw;
    let clampedH = th;
    if (clampedW > maxTexSize || clampedH > maxTexSize) {
      const cap = maxTexSize / Math.max(clampedW, clampedH);
      clampedW = Math.max(2, Math.round(clampedW * cap));
      clampedH = Math.max(2, Math.round(clampedH * cap));
    }
    const lines = clampedW / clampedH < 0.95 ? C.wordmarkTall : C.wordmarkWide;
    drawWordmark(textCanvas, clampedW, clampedH, lines, o.fontFamily);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
  };

  const resize = (forceWordmark = false) => {
    const rect = host.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const area = Math.max(1, rect.width * rect.height);
    // Guarantee at least 2x crispness on mobile/tablet (even in 1x DevTools emulation) and up to 3x on native phones
    const minDpr = area <= 900_000 ? 2 : 1.5;
    const maxDpr = area <= 600_000 ? 3 : 2;
    const nativeDpr = Math.min(Math.max(dpr, minDpr), maxDpr);
    const nativeW = Math.max(2, Math.round(rect.width * nativeDpr));
    const nativeH = Math.max(2, Math.round(rect.height * nativeDpr));
    const w = Math.max(2, Math.round(nativeW * renderScale));
    const h = Math.max(2, Math.round(nativeH * renderScale));

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      aspect = w / h;
      gl.uniform2f(uRes, w, h);
    }

    const wordmarkSizeChanged =
      nativeW !== lastNativeW ||
      nativeH !== lastNativeH ||
      Math.abs(rect.width - lastCssW) > 0.5 ||
      Math.abs(rect.height - lastCssH) > 0.5;

    if (forceWordmark || wordmarkSizeChanged) {
      lastCssW = rect.width;
      lastCssH = rect.height;
      lastNativeW = nativeW;
      lastNativeH = nativeH;
      uploadWordmark(nativeW, nativeH);
    }

    if (!state) state = createState(aspect);
    if (o.reducedMotion) renderStatic();
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(Math.max((now - last) / 1000, 0), 1 / 30);
    last = now;
    if (!state) return;
    const idle = (now - lastMove) / 1000 > C.idleSecondsBeforeAuto;
    const target = pointer && !idle ? pointer : autoTarget(state.time, aspect);
    step(state, dt, target);
    draw();
    // Only step down fluid resolution under sustained <24fps so 30fps mobile power-saver stays native
    acc += dt;
    frames++;
    if (frames === 60) {
      if (acc / frames > 0.042 && renderScale > 0.85) {
        renderScale = 0.85;
        resize(false);
      }
      frames = 0;
      acc = 0;
    }
  };

  const start = () => {
    if (running || o.reducedMotion || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const ac = new AbortController();
  const { signal } = ac;
  const toSpace = (e: PointerEvent): Vec => {
    const r = host.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * aspect,
      y: 1 - (e.clientY - r.top) / r.height,
    };
  };
  if (!o.reducedMotion) {
    const onMove = (e: PointerEvent) => {
      pointer = toSpace(e);
      lastMove = performance.now();
    };
    window.addEventListener("pointermove", onMove, { passive: true, signal });
    window.addEventListener("pointerdown", onMove, { passive: true, signal });
  }
  window.addEventListener("resize", () => resize(false), { passive: true, signal });
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      stop();
      o.onContextLost();
    },
    { signal }
  );
  document.addEventListener(
    "visibilitychange",
    () => (document.hidden ? stop() : start()),
    { signal }
  );

  const io = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    if (visible) start();
    else stop();
  });
  io.observe(host);
  const ro = new ResizeObserver(() => resize(false));
  ro.observe(host);

  refreshColors();
  resize(true);
  if (o.reducedMotion) renderStatic();
  else start();

  return {
    refreshColors,
    redrawWordmark() {
      uploadWordmark(lastNativeW, lastNativeH);
      if (o.reducedMotion) draw();
    },
    destroy() {
      stop();
      ac.abort();
      io.disconnect();
      ro.disconnect();
      gl.deleteTexture(tex);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
