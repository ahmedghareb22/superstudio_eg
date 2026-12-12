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
uniform vec3 uBlobs[${C.chainLength}];        // xy = position (aspect space), z = radius
uniform vec3 uShadowBlobs[${C.chainLength}];  // lagged ghost trail for pale-gray wash
uniform vec3 uDrops[${C.dropCount}];
uniform vec3 uBg;
uniform vec3 uInk;
uniform vec3 uC1; // magenta
uniform vec3 uC2; // orange
uniform vec3 uC3; // electric blue
uniform vec3 uC4; // deep indigo

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.04 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

// Organic distance field with spatial guards so empty background pixels skip FBM work
float field(vec2 p) {
  float d = 1e5;
  for (int i = 0; i < ${C.chainLength}; i++) {
    d = smin(d, length(p - uBlobs[i].xy) - uBlobs[i].z, 0.13);
  }
  if (d < 0.06) {
    float edgeWarp = (fbm(p * 3.4 + vec2(uTime * 0.18, -uTime * 0.14)) - 0.5) * 0.042;
    d -= edgeWarp;
  }

  for (int i = 0; i < ${C.dropCount}; i++) {
    float dd = length(p - uDrops[i].xy) - uDrops[i].z;
    if (dd < 0.015) {
      dd += (noise(p * 18.0 + float(i) * 4.3 + uTime * 0.15) - 0.5) * 0.008;
    }
    d = min(d, dd);
  }
  return d;
}

// Lagging ghost trail field with spatial guard
float shadowField(vec2 p) {
  float d = 1e5;
  for (int i = 0; i < ${C.chainLength}; i++) {
    d = smin(d, length(p - uShadowBlobs[i].xy) - uShadowBlobs[i].z, 0.16);
  }
  for (int i = 0; i < ${C.dropCount}; i++) {
    float dd = length(p + vec2(-0.014, 0.018) - uDrops[i].xy) - (uDrops[i].z * 1.15);
    d = min(d, dd);
  }
  if (d < 0.095) {
    d -= (fbm(p * 2.7 - vec2(uTime * 0.1, uTime * 0.08)) - 0.5) * 0.032;
  }
  return d;
}

// Position along the ribbon (0 = cobalt head -> 0.5 = hot magenta -> 1 = amber-orange tail)
float chainParam(vec2 p) {
  float wSum = 0.0001;
  float tSum = 0.0;
  float denom = float(${C.chainLength - 1});
  for (int i = 0; i < ${C.chainLength}; i++) {
    float dist = max(0.025, length(p - uBlobs[i].xy));
    float w = 1.0 / (dist * dist * dist);
    wSum += w;
    tSum += w * (float(i) / denom);
  }
  float c = tSum / wSum;

  float dropT = c;
  float minD = 1e5;
  for (int i = 0; i < ${C.dropCount}; i++) {
    float dd = length(p - uDrops[i].xy) - uDrops[i].z;
    if (dd < minD) {
      minD = dd;
      dropT = fract(float(i) * 0.37 + 0.12);
    }
  }
  float nearDrop = 1.0 - smoothstep(-0.005, 0.02, minD);
  return mix(c, dropT, nearDrop * 0.8);
}

vec3 ramp(float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 amber = mix(uC2, vec3(1.0, 0.72, 0.12), 0.32);
  vec3 c = mix(uC3, uC1, smoothstep(0.06, 0.48, t));
  c = mix(c, uC2, smoothstep(0.46, 0.80, t));
  c = mix(c, amber, smoothstep(0.76, 1.00, t));
  return c;
}

void main() {
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(vUv.x * asp, vUv.y);
  float px = 1.0 / uRes.y;

  // 1) Base page + subtle wide square grid + 1:1 native-DPR anti-aliased wordmark
  float gridSize = 0.155;
  vec2 gp = (p - vec2(asp * 0.5, 0.5)) / gridSize;
  vec2 gf = abs(fract(gp + 0.5) - 0.5) * gridSize;
  float gDist = min(gf.x, gf.y);
  float gLine = 1.0 - smoothstep(px * 0.45, px * 1.45, gDist);
  vec2 edgeNorm = abs(vUv - 0.5) * 2.0;
  float gFade = mix(1.0, 0.45, smoothstep(0.55, 1.0, max(edgeNorm.x, edgeNorm.y)));
  vec3 bgGrid = mix(uBg, uInk, gLine * 0.065 * gFade);

  float txt = texture(uText, vUv).a;
  vec3 col = mix(bgGrid, uInk, txt);

  // 2) Lagging shadow trail over dark canvas and light wordmark
  float ds = shadowField(p);
  float sh = 1.0 - smoothstep(-0.025, 0.075, ds);
  if (sh > 0.0) {
    col = mix(col, col * 0.55, sh * 0.45);
  }

  // 3) Vivid swirling ink-in-water plume + letter inversion inside the ink
  float d = field(p);
  float mask = 1.0 - smoothstep(-px * 1.4, px * 1.4, d);
  if (mask > 0.0) {
    vec2 q = p * 2.9;
    vec2 w = vec2(
      fbm(q + vec2(0.0, uTime * 0.14)),
      fbm(q + vec2(5.2, 1.3) - uTime * 0.11)
    );
    float f = fbm(q + 2.6 * w + uTime * 0.06);
    float ct = clamp(chainParam(p) + (w.x - 0.5) * 0.55 + (f - 0.5) * 0.45, 0.0, 1.0);

    vec3 liquid = ramp(ct);
    float pocket = smoothstep(0.28, 0.72, fbm(q * 1.65 - w * 1.5));
    liquid = mix(liquid, uC4, pocket * 0.44 * (1.0 - ct * 0.45));

    float depth = clamp(-d * 8.5, 0.0, 1.0);
    liquid = mix(liquid, liquid * 0.65, depth * 0.4);
    liquid += vec3(0.14, 0.07, 0.10) * smoothstep(0.56, 0.92, fbm(q * 2.8 + uTime * 0.18));

    vec3 inside = mix(liquid, uBg, txt);
    col = mix(col, inside, mask);
  }

  outColor = vec4(col, 1.0);
}`;
