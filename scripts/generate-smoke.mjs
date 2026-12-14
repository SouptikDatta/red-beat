/**
 * Procedural red smoke texture (domain-warped fractal noise), used to fill
 * the giant RED BEAT wordmark. Deterministic: same seed → same image.
 *
 *   node scripts/generate-smoke.mjs [seed]
 */
import path from 'node:path';
import sharp from 'sharp';

const W = 1800;
const H = 900;
const SCALE = 2; // render at half-res, upscale smoothly (smoke is soft anyway)
const seed = Number(process.argv[2] ?? 7);

// --- value noise with smooth interpolation --------------------------------
const PERM = new Uint8Array(512);
{
  let s = seed >>> 0;
  const rand = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
}
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;
// 2D Perlin gradient noise (no lattice artefacts), output ~[0, 1].
const DIRS = Array.from({ length: 16 }, (_, i) => [
  Math.cos((i / 16) * Math.PI * 2),
  Math.sin((i / 16) * Math.PI * 2),
]);
function noise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const X = xi & 255;
  const Y = yi & 255;
  const dot = (i, j) => {
    const [gx, gy] = DIRS[PERM[PERM[X + i] + Y + j] & 15];
    return gx * (xf - i) + gy * (yf - j);
  };
  const u = fade(xf);
  const v = fade(yf);
  return lerp(lerp(dot(0, 0), dot(1, 0), u), lerp(dot(0, 1), dot(1, 1), u), v) * 0.7 + 0.5;
}
function fbm(x, y) {
  let sum = 0;
  let amp = 0.5;
  for (let o = 0; o < 5; o++) {
    sum += amp * noise(x, y);
    x = x * 2.02 + 17.3;
    y = y * 2.02 + 9.1;
    amp *= 0.5;
  }
  return sum;
}

// --- render -----------------------------------------------------------------
const w = W / SCALE;
const h = H / SCALE;
const rgb = Buffer.alloc(w * h * 3);
// Colour ramp: black → blood red → brand red → hot highlight.
const ramp = [
  [0.0, [4, 2, 2]],
  [0.35, [40, 3, 5]],
  [0.55, [140, 8, 14]],
  [0.72, [215, 20, 26]],
  [0.88, [232, 38, 40]],
  [1.0, [255, 118, 106]],
];
function colour(t) {
  t = Math.min(1, Math.max(0, t));
  for (let i = 1; i < ramp.length; i++) {
    const [t1, c1] = ramp[i];
    const [t0, c0] = ramp[i - 1];
    if (t <= t1) {
      const k = (t - t0) / (t1 - t0);
      return c0.map((c, j) => c + (c1[j] - c) * k);
    }
  }
  return ramp.at(-1)[1];
}

for (let py = 0; py < h; py++) {
  for (let px = 0; px < w; px++) {
    const x = (px / w) * 2.4;
    const y = (py / h) * 1.2;
    // Two levels of domain warping make swirly, billowing smoke.
    const qx = fbm(x, y);
    const qy = fbm(x + 5.2, y + 1.3);
    const rx = fbm(x + 2.6 * qx + 1.7, y + 2.6 * qy + 9.2);
    const ry = fbm(x + 2.6 * qx + 8.3, y + 2.6 * qy + 2.8);
    let v = fbm(x + 2.2 * rx, y + 2.2 * ry);
    // Soft contrast curve: deep blacks, billowing mids, a few bright wisps.
    const t = Math.min(1, Math.max(0, (v - 0.36) / 0.36));
    v = t * t * (3 - 2 * t);
    const [r, g, b] = colour(v);
    const i = (py * w + px) * 3;
    rgb[i] = r;
    rgb[i + 1] = g;
    rgb[i + 2] = b;
  }
}

const out = path.resolve(import.meta.dirname, '../src/assets/images/smoke.webp');
await sharp(rgb, { raw: { width: w, height: h, channels: 3 } })
  .resize(W, H, { kernel: 'lanczos3' })
  .blur(2.2)
  .webp({ quality: 74, effort: 6 })
  .toFile(out);
console.log('smoke.webp written', out);
