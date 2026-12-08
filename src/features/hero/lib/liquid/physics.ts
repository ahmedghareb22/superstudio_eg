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
  const head = { x: aspect * 0.28, y: -0.22 }; // starts below the screen and curls up
  const drops: Drop[] = Array.from({ length: C.dropCount }, (_, idx) => ({
    x: aspect * (0.15 + rand() * 0.7),
    y: 0.15 + rand() * 0.7,
    vx: 0,
    vy: 0,
    k: 8 + rand() * 14,
    c: 2.8 + rand() * 2.4,
    r: idx % 4 === 0 ? 0.015 + rand() * 0.01 : 0.007 + rand() * 0.011,
    orbitR: 0.16 + rand() * 0.48,
    orbitSpeed: (rand() - 0.5) * 1.05,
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

/** Sweeping figure-eight and diagonal arcs used when the pointer is idle or unavailable. */
export function autoTarget(t: number, aspect: number): Vec {
  return {
    x: aspect * (0.5 + 0.46 * Math.sin(t * 0.85) + 0.08 * Math.cos(t * 1.7)),
    y: 0.5 + 0.34 * Math.sin(t * 1.18 + 0.9) + 0.1 * Math.cos(t * 0.62),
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
      const ty = s.head.y + Math.sin(a) * d.orbitR * 0.72;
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

/** Fills the Float32Arrays that go straight into the shader uniforms. */
export function pack(
  s: LiquidState,
  scale: number,
  blobs: Float32Array,
  drops: Float32Array,
  shadowBlobs?: Float32Array
): void {
  const speed = Math.hypot(s.vel.x, s.vel.y);
  const swell = 1 + Math.min(speed * 0.018, 0.2);
  for (let i = 0; i < C.chainLength; i++) {
    const p = sampleAt(s.history, s.time - i * C.chainDelay);
    blobs[i * 3] = p.x;
    blobs[i * 3 + 1] = p.y;
    blobs[i * 3 + 2] = C.radii[i]! * scale * swell;

    if (shadowBlobs) {
      const sp = sampleAt(s.history, s.time - C.shadowLag - i * (C.chainDelay * 1.15));
      shadowBlobs[i * 3] = sp.x + 0.014;
      shadowBlobs[i * 3 + 1] = sp.y - 0.018;
      shadowBlobs[i * 3 + 2] = C.radii[i]! * scale * swell * 1.18;
    }
  }
  s.drops.forEach((d, i) => {
    drops[i * 3] = d.x;
    drops[i * 3 + 1] = d.y;
    drops[i * 3 + 2] = d.r * scale;
  });
}
