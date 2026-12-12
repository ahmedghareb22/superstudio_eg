# Hero Section Spec: "Liquid Ink" Hero for Super Studio EG

Read this whole file before writing code. Follow it step by step. It overrides the palette suggestions in earlier prompts.
The shader (section 6) and the physics module (section 5) were tested outside the project: the shader renders correctly in headless Chromium and the physics runs without NaN. The glue code (renderer, components) is written to the same design but not run yet, so expect to debug it.

---

## 1. What we are building

A full-screen hero on an off-white page with a **giant black wordmark** ("SUPER STUDIO") in the middle. A **liquid blob of colored ink-smoke** moves over the page. It follows the mouse (or a finger) with springy, laggy, stretchy motion, and it leaves small droplets floating around it.

The key trick: **where the blob overlaps the wordmark, the letters turn white** (they become the page background color), and the blob keeps its colors everywhere else. The blob also casts a soft gray shadow that darkens the black letters near its edges.

Page style: elegant, mostly white and black, with a few vivid accent colors that only show up inside the liquid.

### The reference video (observed frame by frame, 4.8 seconds)

- **Background:** flat off-white. **Wordmark:** one giant word in heavy black grotesque sans, tight letter-spacing, spanning about 90% of the width, vertically centered.
- **UI around it, all tiny:** top-start corner has a 2-line tagline, with a small black pill button "START A PROJECT →" under it. Top-end corner has a small 3-item list. Bottom-start has a short line + "Browse". Bottom-end has "Roam to unveil".
- **0.0 – 0.4 s:** a worm-shaped blob, magenta fading to orange, curls up from the bottom of the screen like a hook. A few tiny droplets (pink, orange) float near the top. The text is fully black.
- **0.4 – 0.8 s:** the blob stretches into a long horizontal worm: navy blue in the head, pink in the tail, with small orange droplets around. It is below the text, so no overlap yet.
- **0.8 – 1.2 s:** the blue head reaches the left part of the word. Letters under it flip to **white**. The blob edge has a soft gray shadow.
- **1.2 – 1.6 s:** the blob swings up diagonally toward the top-right, now pink, blue and orange swirled together. Letters under it are white, the rest stay black.
- **1.6 – 2.4 s:** the blob turns orange and yellow with dark swirls and rises toward the top-right. Small dark-red and blue droplets sit under the text.
- **2.4 – 3.2 s:** the blob drops down the right edge, orange-brown, and crosses the last letters ("E"), which turn white.
- **3.2 – 3.6 s:** the blob leaves the screen at the bottom-right. The word is fully black again. Only tiny droplets remain.
- **3.6 – 4.8 s:** a new blob (magenta + orange) rises again, then a blue-headed one sweeps in from the top-left. Near the end the shadow makes the letters gray.

Takeaways: the blob is **long and stretched while moving**, **rounder when slow**, its **color is an ink-in-water smoke texture that keeps flowing**, it can **leave the screen and come back**, and the word is **always black except where the liquid overlaps it**.

---

## 2. Palette (use exactly these; everything is a CSS variable)

Add to `src/styles/tokens.css` (create the variables if missing, do not rename existing ones):

```css
:root {
  --hero-bg: #f1f1ee; /* off-white page */
  --hero-ink: #0a0a0a; /* wordmark black */
  --hero-liquid-1: #ff1f8e; /* hot magenta */
  --hero-liquid-2: #ff6a00; /* orange */
  --hero-liquid-3: #1b2bff; /* electric blue */
  --hero-liquid-4: #120a2e; /* deep violet-black (the dark swirls) */
  --header-height: 72px;
}
[data-theme="dark"],
.dark {
  --hero-bg: #0b0b0c;
  --hero-ink: #f4f4f1;
  --hero-liquid-4: #3a1f8f; /* lighter so dark swirls are visible on dark */
}
```

Rules:

- **Hex values only** for the six `--hero-*` color variables (the WebGL code parses hex).
- Site-wide: white and black are the main colors. Use the four liquid colors as **accents only** (button hover, badges, small highlights, focus ring accents). Never as large flat backgrounds.
- Map them into the Tailwind v4 theme as `accent-magenta`, `accent-orange`, `accent-blue`, `accent-violet`.

---

## 3. Libraries

**No new dependency is needed.** The effect uses raw WebGL2 and the browser Canvas 2D API only. Do not install three.js, ogl, GSAP or react-three-fiber.

Font: the wordmark needs a **very heavy Latin grotesque**. Use `Inter` from `next/font/google` as the display font:

```ts
const display = Inter({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
```

(The variable font includes weight 900.) Apply `font-family: var(--font-display); font-weight: 900;` on the hero wordmark.

---

## 4. Files to create

```
src/features/hero/
├── config.ts                         # all tunable numbers (section 5)
├── components/
│   ├── HeroSection.tsx               # SERVER component: layout + h1 + text overlay
│   ├── LiquidHeroLoader.tsx          # "use client": dynamic import, ssr:false
│   └── LiquidHeroCanvas.tsx          # "use client": canvas + lifecycle
├── lib/liquid/
│   ├── physics.ts                    # springs, history chain, droplets (pure, no DOM)
│   ├── shader.ts                     # VERT + FRAG strings
│   ├── text-texture.ts               # draws the wordmark to a 2D canvas
│   └── renderer.ts                   # WebGL setup, loop, pointer, resize, cleanup
└── hero.css                          # tiny styles for states and fades
```

Use the hero in `src/app/[locale]/page.tsx` as the first section. Keep every file small. Named exports.

---

## 5. Config and physics

### `src/features/hero/config.ts`

```ts
export const HERO_CONFIG = {
  wordmarkWide: ["SUPER STUDIO"], // used when width/height >= 0.95
  wordmarkTall: ["SUPER", "STUDIO"], // used on portrait screens
  chainLength: 8, // number of circles in the worm
  dropCount: 10, // floating droplets
  radii: [0.09, 0.088, 0.082, 0.074, 0.064, 0.052, 0.04, 0.028], // head -> tail, in screen-height units
  chainDelay: 0.085, // seconds between each circle (bigger = longer worm)
  historySeconds: 0.9, // must be > chainLength * chainDelay
  headStiffness: 26, // higher = snappier
  headDamping: 8.5, // lower = more wobble
  idleSecondsBeforeAuto: 1.6, // pointer idle time before the blob drifts on its own
  maxStep: 1 / 120,
} as const;
```

Units: the whole simulation uses **aspect-corrected screen space**: `x` goes from 0 to `aspect` (width / height), `y` goes from 0 (bottom) to 1 (top). A radius of `0.09` means 9% of the screen height.

### `src/features/hero/lib/liquid/physics.ts`

```ts
import { HERO_CONFIG as C } from "../../config";

export interface Vec {
  x: number;
  y: number;
}
interface Sample {
  t: number;
  x: number;
  y: number;
}
interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  k: number;
  c: number;
  r: number;
  orbitR: number;
  orbitSpeed: number;
  phase: number;
}
export interface LiquidState {
  time: number;
  head: Vec;
  vel: Vec;
  history: Sample[];
  drops: Drop[];
}

export function createState(
  aspect: number,
  rand: () => number = Math.random
): LiquidState {
  const head = { x: aspect * 0.62, y: -0.22 }; // starts below the screen and rises in
  const drops: Drop[] = Array.from({ length: C.dropCount }, () => ({
    x: head.x + (rand() - 0.5) * aspect,
    y: rand(),
    vx: 0,
    vy: 0,
    k: 3 + rand() * 9,
    c: 1.6 + rand() * 2.4,
    r: 0.006 + rand() * 0.011,
    orbitR: 0.14 + rand() * 0.5,
    orbitSpeed: (rand() - 0.5) * 0.9,
    phase: rand() * Math.PI * 2,
  }));
  return {
    time: 0,
    head,
    vel: { x: 0, y: 0 },
    history: [{ t: 0, x: head.x, y: head.y }],
    drops,
  };
}

/** Smooth drift used when the pointer is idle or not available (touch, keyboard users). */
export function autoTarget(t: number, aspect: number): Vec {
  return {
    x: aspect * (0.5 + 0.4 * Math.sin(t * 0.8)),
    y: 0.5 + 0.26 * Math.sin(t * 1.15 + 1.3),
  };
}

export function step(s: LiquidState, dtRaw: number, target: Vec): void {
  const dt = Math.min(dtRaw, 1 / 30);
  const n = Math.max(1, Math.ceil(dt / C.maxStep));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.time += h;
    s.vel.x += ((target.x - s.head.x) * C.headStiffness - s.vel.x * C.headDamping) * h;
    s.vel.y += ((target.y - s.head.y) * C.headStiffness - s.vel.y * C.headDamping) * h;
    s.head.x += s.vel.x * h;
    s.head.y += s.vel.y * h;
    for (const d of s.drops) {
      const a = d.phase + s.time * d.orbitSpeed;
      const tx = s.head.x + Math.cos(a) * d.orbitR;
      const ty = s.head.y + Math.sin(a) * d.orbitR * 0.7;
      d.vx += ((tx - d.x) * d.k - d.vx * d.c) * h;
      d.vy += ((ty - d.y) * d.k - d.vy * d.c) * h;
      d.x += d.vx * h;
      d.y += d.vy * h;
    }
  }
  s.history.push({ t: s.time, x: s.head.x, y: s.head.y });
  const cutoff = s.time - C.historySeconds;
  while (s.history.length > 2 && s.history[1]!.t < cutoff) s.history.shift();
}

function sampleAt(hist: Sample[], t: number): Vec {
  for (let j = hist.length - 1; j >= 0; j--) {
    const a = hist[j]!;
    if (a.t <= t) {
      const b = hist[j + 1];
      if (!b) return { x: a.x, y: a.y };
      const k = (t - a.t) / Math.max(1e-6, b.t - a.t);
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
  }
  return { x: hist[0]!.x, y: hist[0]!.y };
}

/** Fills the two Float32Arrays that go straight into the shader uniforms. */
export function pack(
  s: LiquidState,
  scale: number,
  blobs: Float32Array,
  drops: Float32Array
): void {
  const speed = Math.hypot(s.vel.x, s.vel.y);
  const swell = 1 + Math.min(speed * 0.04, 0.2); // blob gets slightly fatter when fast
  for (let i = 0; i < C.chainLength; i++) {
    const p = sampleAt(s.history, s.time - i * C.chainDelay);
    blobs[i * 3] = p.x;
    blobs[i * 3 + 1] = p.y;
    blobs[i * 3 + 2] = C.radii[i]! * scale * swell;
  }
  s.drops.forEach((d, i) => {
    drops[i * 3] = d.x;
    drops[i * 3 + 1] = d.y;
    drops[i * 3 + 2] = d.r * scale;
  });
}
```

How the motion works (so you understand it): the **head** is a damped spring chasing the pointer. The other 7 circles are **not** separate springs. Each one is placed where the head was `i * 0.085` seconds ago (read from a short position history). That makes the body trace the head's path like a snake, so it stretches when moving fast and collapses into a round blob when still. The droplets are loose springs that orbit the head at different distances and lag behind it.

---

## 6. The shader

### `src/features/hero/lib/liquid/shader.ts`

```ts
import { HERO_CONFIG as C } from "../../config";

export const VERT = /* glsl */ `#version 300 es
in vec2 position;
out vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

export const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;

uniform sampler2D uText;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uBlobs[${C.chainLength}];   // xy = position (aspect space), z = radius
uniform vec3 uDrops[${C.dropCount}];
uniform vec3 uBg;
uniform vec3 uInk;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uC4;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= 0.5; }
  return v;
}
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

// distance field: negative inside the liquid
float field(vec2 p) {
  float d = 1e5;
  for (int i = 0; i < ${C.chainLength}; i++) d = smin(d, length(p - uBlobs[i].xy) - uBlobs[i].z, 0.10);
  for (int i = 0; i < ${C.dropCount}; i++) d = min(d, length(p - uDrops[i].xy) - uDrops[i].z);
  return d;
}

vec3 ramp(float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 c = mix(uC1, uC2, smoothstep(0.00, 0.35, t));
  c = mix(c, uC3, smoothstep(0.30, 0.65, t));
  c = mix(c, uC4, smoothstep(0.62, 0.95, t));
  return c;
}

void main() {
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(vUv.x * asp, vUv.y);
  float px = 1.0 / uRes.y;

  // 1) page + black wordmark
  float txt = texture(uText, vUv).a;
  vec3 col = mix(uBg, uInk, txt);

  // 2) soft shadow of the liquid, offset down-right, darkens text too
  float ds = field(p + vec2(-0.012, 0.016));
  float sh = 1.0 - smoothstep(-0.02, 0.07, ds);
  col = mix(col, col * 0.55 + vec3(0.18), sh * 0.38);

  // 3) the liquid itself
  float d = field(p);
  float mask = 1.0 - smoothstep(-px * 1.2, px * 1.2, d);
  if (mask > 0.0) {
    vec2 q = p * 3.2;
    vec2 w = vec2(fbm(q + vec2(0.0, uTime * 0.12)), fbm(q + vec2(5.2, 1.3) - uTime * 0.10));
    float f = fbm(q + 2.4 * w + uTime * 0.05);
    float depth = clamp(-d * 9.0, 0.0, 1.0);                       // darker toward the core
    vec3 liquid = ramp((f - 0.25) * 2.3 + (w.x - 0.5) * 0.7);      // ink-in-water colors
    liquid = mix(liquid, liquid * 0.55, depth * 0.55);
    liquid += 0.10 * smoothstep(0.55, 0.95, fbm(q * 2.7 + uTime * 0.2)); // bright wisps
    vec3 inside = mix(liquid, uBg, txt);                           // letters flip to page color inside the liquid
    col = mix(col, inside, mask);
  }
  outColor = vec4(col, 1.0);
}`;
```

How it works: for every pixel we compute a **distance field** (how far the pixel is from the liquid shape, using circles joined with a smooth-minimum so they melt together). Inside the shape we paint a **flowing noise texture** mapped through the 4-color ramp. The wordmark is read from a texture; inside the liquid its color becomes the page color (white), outside it stays black.

---

## 7. Wordmark texture

### `src/features/hero/lib/liquid/text-texture.ts`

```ts
/** Draws the wordmark (alpha only) so the shader can read it. Auto-fits width and height. */
export function drawWordmark(
  target: HTMLCanvasElement,
  w: number,
  h: number,
  lines: readonly string[],
  family: string
): void {
  target.width = w;
  target.height = h;
  const ctx = target.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const PROBE = 100,
    CAP = 0.727,
    PITCH = 0.86,
    SPACING = -0.02; // Inter cap-height, line pitch, tracking (em)
  const setFont = (size: number) => {
    ctx.font = `900 ${size}px ${family}`;
    if ("letterSpacing" in ctx)
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
        `${SPACING * size}px`;
  };
  setFont(PROBE);
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const byWidth = (0.92 * w * PROBE) / widest;
  const byHeight = (0.62 * h) / ((lines.length - 1) * PITCH + CAP);
  const size = Math.min(byWidth, byHeight);
  setFont(size);

  const block = (lines.length - 1) * size * PITCH + size * CAP;
  const top = h * 0.5 - block / 2 + h * 0.02;
  lines.forEach((line, i) =>
    ctx.fillText(line, w / 2, top + size * CAP + i * size * PITCH)
  );
}
```

---

## 8. Renderer

### `src/features/hero/lib/liquid/renderer.ts`

Write this file with exactly these responsibilities (code below is the full intended implementation):

```ts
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
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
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
    uDrops = U("uDrops");

  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(U("uText"), 0);

  const textCanvas = document.createElement("canvas");
  const blobs = new Float32Array(C.chainLength * 3);
  const drops = new Float32Array(C.dropCount * 3);

  let renderScale = 1;
  let aspect = 1;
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
    const set = (u: string, v: string) =>
      gl.uniform3fv(U(u), hexToRgb(cs.getPropertyValue(v)));
    set("uBg", "--hero-bg");
    set("uInk", "--hero-ink");
    set("uC1", "--hero-liquid-1");
    set("uC2", "--hero-liquid-2");
    set("uC3", "--hero-liquid-3");
    set("uC4", "--hero-liquid-4");
    if (o.reducedMotion) renderStatic();
  };

  const draw = () => {
    if (!state) return;
    pack(state, 1, blobs, drops);
    gl.uniform1f(uTime, state.time);
    gl.uniform3fv(uBlobs, blobs);
    gl.uniform3fv(uDrops, drops);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  function renderStatic() {
    state = createState(aspect);
    for (let i = 0; i < 90; i++) step(state, 1 / 60, { x: aspect * 0.6, y: 0.5 });
    draw();
  }

  const resize = () => {
    const rect = host.getBoundingClientRect();
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const k = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2) * renderScale;
    const w = Math.max(2, Math.round(rect.width * k));
    const h = Math.max(2, Math.round(rect.height * k));
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    aspect = w / h;
    gl.uniform2f(uRes, w, h);
    const lines = aspect < 0.95 ? C.wordmarkTall : C.wordmarkWide;
    drawWordmark(textCanvas, w, h, lines, o.fontFamily);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
    if (!state) state = createState(aspect);
    if (o.reducedMotion) renderStatic();
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = (now - last) / 1000;
    last = now;
    if (!state) return;
    const idle = (now - lastMove) / 1000 > C.idleSecondsBeforeAuto;
    const target = pointer && !idle ? pointer : autoTarget(state.time, aspect);
    step(state, dt, target);
    draw();
    // adaptive quality: if the device is slow, lower the render resolution a bit
    acc += dt;
    frames++;
    if (frames === 60) {
      if (acc / frames > 0.026 && renderScale > 0.55) {
        renderScale -= 0.15;
        resize();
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
    host.addEventListener("pointermove", onMove, { passive: true, signal });
    host.addEventListener("pointerdown", onMove, { passive: true, signal });
  }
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
  const ro = new ResizeObserver(() => resize());
  ro.observe(host);

  refreshColors();
  resize();
  if (o.reducedMotion) renderStatic();
  else start();

  return {
    refreshColors,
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
```

---

## 9. React components

### `LiquidHeroLoader.tsx` (client)

```tsx
"use client";
import dynamic from "next/dynamic";

export const LiquidHeroLoader = dynamic(
  () => import("./LiquidHeroCanvas").then((m) => m.LiquidHeroCanvas),
  { ssr: false }
);
```

### `LiquidHeroCanvas.tsx` (client)

Behavior:

1. Render `<canvas aria-hidden="true" className="hero-canvas" />` only.
2. In `useEffect`:
   - Find the host: `canvas.closest("[data-hero]")`. Find the wordmark: `host.querySelector("[data-hero-wordmark]")`.
   - Read `reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches`.
   - Get the font family: `getComputedStyle(wordmarkEl).fontFamily`.
   - `await document.fonts.load("900 100px " + family)` then `await document.fonts.ready`. If the component unmounted meanwhile, stop.
   - Call `createLiquidRenderer(...)`. If it returns `null`, set `host.dataset.state = "fallback"` and stop. Otherwise set `host.dataset.state = "ready"`.
   - `onContextLost` sets `host.dataset.state = "fallback"`.
   - Theme changes: add a `MutationObserver` on `document.documentElement` watching the `class` and `data-theme` attributes, and call `renderer.refreshColors()` when they change.
   - Cleanup: disconnect the observer, call `renderer.destroy()`, and use a `cancelled` flag so async work never runs after unmount.
3. Never use `useState` for per-frame data. Nothing in the animation loop touches React.

### `HeroSection.tsx` (server component)

```tsx
<section data-hero data-state="loading" className="hero">
  <h1 data-hero-wordmark className="hero-wordmark">
    {HERO_CONFIG.wordmarkWide[0]}
  </h1>
  <LiquidHeroLoader />
  <div className="hero-overlay">
    {" "}
    {/* pointer-events: none, except the CTA */}
    <div className="hero-top-start">
      <p>{t("tagline")}</p>
      <Button asChild>
        <Link href="/contact">{t("cta")}</Link>
      </Button>
    </div>
    <div className="hero-bottom-start">{t("browse")}</div>
    <div className="hero-bottom-end">{t("hint")}</div>
  </div>
</section>
```

Rules:

- The `<h1>` is the real, accessible, SEO heading. In the `loading` and `fallback` states it is **visible CSS text**. In the `ready` state it fades out (`opacity: 0`) because the canvas draws the same word. Do not use `display: none` (it must stay readable by screen readers and search engines).
- Do **not** duplicate the header navigation inside the hero. The global Header already exists.
- Use logical properties only (`start`, `end`, `ms-`, `pe-`...). The wordmark is Latin and stays LTR even on the Arabic page. Everything else mirrors in RTL.
- The CTA arrow icon must mirror in RTL.
- Hint text: show "Move your cursor" on fine pointers and "Drag your finger" on touch (CSS `@media (pointer: coarse)` to swap two spans).

### `hero.css`

```css
.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: calc(100svh - var(--header-height));
  background: var(--hero-bg);
  color: var(--hero-ink);
  touch-action: pan-y; /* vertical page scroll still works on touch */
}
.hero-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  opacity: 0;
  transition: opacity 400ms ease;
}
.hero[data-state="ready"] .hero-canvas {
  opacity: 1;
}

.hero-wordmark {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  margin: 0;
  text-align: center;
  font-family: var(--font-display), system-ui, sans-serif;
  font-weight: 900;
  letter-spacing: -0.02em;
  line-height: 0.86;
  font-size: clamp(3.5rem, 14vw, 15rem);
  direction: ltr;
  transition: opacity 400ms ease;
}
.hero[data-state="ready"] .hero-wordmark {
  opacity: 0;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  padding: clamp(1rem, 3vw, 2.5rem);
}
.hero-overlay a,
.hero-overlay button {
  pointer-events: auto;
}
.hero-overlay > * {
  animation: hero-fade 800ms 300ms both ease-out;
}
@keyframes hero-fade {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .hero-overlay > * {
    animation: none;
  }
  .hero-canvas,
  .hero-wordmark {
    transition: none;
  }
}
```

Text color on the overlay must keep AA contrast against `--hero-bg`. Note the small text can pass over the liquid; that is acceptable because the liquid only reaches there briefly.

### Messages (placeholders, I will rewrite the copy later)

`messages/en.json` → `"hero": { "tagline": "Brands, content and websites for businesses that want to be noticed.", "cta": "Start your project", "browse": "Browse our work", "hint": "Move your cursor" }`

`messages/ar.json` → `"hero": { "tagline": "هوية ومحتوى ومواقع لأي بيزنس عايز يتشاف.", "cta": "ابدأ مشروعك", "browse": "شوف شغلنا", "hint": "حرّك الماوس" }`

---

## 10. Behavior rules (acceptance criteria)

1. **Desktop:** the blob follows the mouse with spring lag and stretches while moving. When the mouse stops for about 1.6 s, it drifts on its own along a smooth looping path.
2. **Mobile / touch:** it follows the finger while touching and drifts on its own otherwise. Vertical scrolling must still work normally.
3. **Entrance:** on load, the blob rises from below the screen (the head starts at y = -0.22).
4. **Letters flip to the page color only inside the liquid.** Outside it they are black. The soft shadow slightly darkens the letters near the blob edges.
5. **Reduced motion:** no loop, no listeners. One static frame with the blob at about 60% of the width, vertically centered.
6. **No WebGL2 / context lost:** the CSS wordmark stays visible. The page must still look good and work.
7. **Performance:** about 60 fps on a normal laptop. The loop pauses when the hero is off-screen or the tab is hidden. DPR is capped (2 on desktop, 1.5 on touch devices). Adaptive resolution lowers quality on slow devices.
8. **Cleanup:** navigating away destroys the renderer (no leaks, no console errors).
9. **Theme:** switching light/dark updates the colors without reloading.
10. **Layout:** zero layout shift (CLS 0). The canvas fills the hero exactly. Resizing the window redraws the wordmark correctly.
11. **Accessibility:** the canvas is `aria-hidden`. The `<h1>` exists. The CTA has a visible focus ring and a touch target of at least 44px.
12. **TypeScript strict, no `any`** (the one cast for `letterSpacing` is the allowed exception). Lint clean.

## 11. Tuning knobs (everything in `config.ts` and the CSS variables)

| Want                   | Change                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------- |
| Longer worm            | raise `chainDelay` (and `historySeconds` to stay above `chainLength * chainDelay`) |
| Fatter or thinner blob | scale `radii`                                                                      |
| Snappier or floatier   | `headStiffness` up (snappier) / `headDamping` down (more wobble)                   |
| More or fewer droplets | `dropCount` (the shader reads it automatically)                                    |
| Different colors       | the four `--hero-liquid-*` variables                                               |
| Idle drift speed       | the two multipliers inside `autoTarget`                                            |

## 12. When you finish

Show me the list of files created or changed, plus any problem you hit (shader compile errors, font loading, hydration warnings). Then stop and wait for my confirmation. Do not build any other section yet.
