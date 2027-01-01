// H01 textures generated once on the client: the word's signed distance
// field (anamorphic mask), the woven membrane tile and the floor light map.
import { LETTERS, WORD_TAN, wordToTan, LAMINAE, type V3 } from "./torera";

export const MASK_PAD = 0.012;
export const MASK_RANGE = 12; // texels encoded each side of the outline
export const MASK_RECT = {
  x0: WORD_TAN.x0 - MASK_PAD,
  y0: WORD_TAN.y0 - MASK_PAD,
  x1: WORD_TAN.x1 + MASK_PAD,
  y1: WORD_TAN.y1 + MASK_PAD,
};

// Felzenszwalb & Huttenlocher squared distance transform, 1D.
function edt1(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
}
function edt2(grid: Float64Array, w: number, h: number) {
  const n = Math.max(w, h);
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
    edt1(f, h, d, v, z);
    for (let y = 0; y < h; y++) grid[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = grid[y * w + x];
    edt1(f, w, d, v, z);
    for (let x = 0; x < w; x++) grid[y * w + x] = Math.sqrt(d[x]);
  }
}

/** Signed distance field of the word in the final camera's tangent space. */
export function wordSdf(width: number) {
  const r = MASK_RECT;
  const height = Math.round(((r.y1 - r.y0) / (r.x1 - r.x0)) * width);
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, width, height);
  g.fillStyle = "#fff";
  g.beginPath();
  for (const l of LETTERS)
    for (const ring of l.rings)
      ring.forEach(([x, y], i) => {
        const [tx, ty] = wordToTan(x, y);
        const px = ((tx - r.x0) / (r.x1 - r.x0)) * width;
        const py = ((r.y1 - ty) / (r.y1 - r.y0)) * height;
        if (i) g.lineTo(px, py);
        else g.moveTo(px, py);
      });
  g.fill("evenodd");
  const px = g.getImageData(0, 0, width, height).data;
  const N = width * height, BIG = 1e20;
  const outside = new Float64Array(N), inside = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const a = px[i * 4] / 255;
    // Sub-pixel seed from the anti-aliased coverage.
    outside[i] = a >= 0.5 ? 0 : a > 0 ? (0.5 - a) ** 2 : BIG;
    inside[i] = a < 0.5 ? 0 : a < 1 ? (a - 0.5) ** 2 : BIG;
  }
  edt2(outside, width, height);
  edt2(inside, width, height);
  const out = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const sd = outside[i] - inside[i]; // > 0 outside the letters
    out[i] = Math.max(0, Math.min(255, Math.round((0.5 + sd / (2 * MASK_RANGE)) * 255)));
  }
  // Rows run bottom-up for GL.
  const flipped = new Uint8Array(N);
  for (let y = 0; y < height; y++) flipped.set(out.subarray(y * width, (y + 1) * width), (height - 1 - y) * width);
  return { data: flipped, width, height };
}

/** Plain-weave tile: RGB = tangent normal, A = thread height (albedo cue). */
export function weaveTile(size = 256, threads = 8) {
  const out = new Uint8Array(size * size * 4);
  const h = new Float32Array(size * size);
  const cell = size / threads;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const cx = Math.floor(x / cell), cy = Math.floor(y / cell);
      const fx = (x + 0.5) / cell - cx, fy = (y + 0.5) / cell - cy;
      const warp = Math.sin(Math.PI * fx) ** 0.7; // thread running along y
      const weft = Math.sin(Math.PI * fy) ** 0.7; // thread running along x
      const warpOver = (cx + cy) % 2 === 0;
      const bendW = Math.sin(Math.PI * fy) * 0.35; // the thread arches over the crossing one
      const bendF = Math.sin(Math.PI * fx) * 0.35;
      const a = warp * (warpOver ? 0.65 + bendW : 0.35 - bendW * 0.5);
      const b = weft * (warpOver ? 0.35 - bendF * 0.5 : 0.65 + bendF);
      // slub: slow irregularity along the yarn
      const slub = 0.92 + 0.08 * Math.sin(cx * 2.1 + y * 0.05) * Math.cos(cy * 1.7 + x * 0.04);
      h[y * size + x] = Math.max(a, b) * slub;
    }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const at = (xx: number, yy: number) => h[((yy + size) % size) * size + ((xx + size) % size)];
      const dx = (at(x + 1, y) - at(x - 1, y)) * 2.2, dy = (at(x, y + 1) - at(x, y - 1)) * 2.2;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      out[i] = Math.round((-dx / len * 0.5 + 0.5) * 255);
      out[i + 1] = Math.round((-dy / len * 0.5 + 0.5) * 255);
      out[i + 2] = Math.round((1 / len * 0.5 + 0.5) * 255);
      out[i + 3] = Math.round(h[y * size + x] * 255);
    }
  return { data: out, size };
}

export const LIGHTMAP = { x0: -12, x1: 12, z0: -9, z1: 8, w: 288, h: 204 };

/**
 * Floor light map at rest: R = back-light visibility (shadows thrown toward
 * the viewer, light streaming between the laminae), G = contact occlusion.
 */
export function floorLight(backDir: V3) {
  const { x0, x1, z0, z1, w, h } = LIGHTMAP;
  const quads = LAMINAE.map((l) => {
    const [bl, br, tr, tl] = l.quad;
    const ex: V3 = [br[0] - bl[0], 0, br[2] - bl[2]];
    const len = Math.hypot(ex[0], ex[2]);
    return { bl, ex: [ex[0] / len, 0, ex[2] / len] as V3, len, n: l.n, hl: tl[1], hr: tr[1] };
  });
  const vis = new Float32Array(w * h), occ = new Float32Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const px = x0 + ((i + 0.5) / w) * (x1 - x0), pz = z0 + ((j + 0.5) / h) * (z1 - z0);
      let lit = 1, ao = 1;
      for (const q of quads) {
        const rx = px - q.bl[0], rz = pz - q.bl[2];
        // contact occlusion: distance to the foot segment
        const u = Math.max(0, Math.min(q.len, rx * q.ex[0] + rz * q.ex[2]));
        const dx = rx - q.ex[0] * u, dz = rz - q.ex[2] * u;
        const dist = Math.hypot(dx, dz);
        ao *= 1 - 0.55 * Math.exp(-dist / 0.22);
        // shadow: ray toward the back light
        const denom = q.n[0] * backDir[0] + q.n[2] * backDir[2];
        if (Math.abs(denom) < 1e-4) continue;
        const s = -(rx * q.n[0] + rz * q.n[2]) / denom;
        if (s <= 0) continue;
        const hx = rx + backDir[0] * s, hz = rz + backDir[2] * s, hy = backDir[1] * s;
        const hu = hx * q.ex[0] + hz * q.ex[2];
        if (hu < 0 || hu > q.len) continue;
        const top = q.hl + (q.hr - q.hl) * (hu / q.len);
        if (hy < top) lit *= 0.12 + 0.88 * Math.min(1, s / 14);
      }
      vis[j * w + i] = lit;
      occ[j * w + i] = ao;
    }
  // soften (penumbra)
  const blur = (a: Float32Array, r: number) => {
    const t = new Float32Array(a.length);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        let s = 0, n = 0;
        for (let k = -r; k <= r; k++) {
          const ii = i + k;
          if (ii < 0 || ii >= w) continue;
          s += a[j * w + ii];
          n++;
        }
        t[j * w + i] = s / n;
      }
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        let s = 0, n = 0;
        for (let k = -r; k <= r; k++) {
          const jj = j + k;
          if (jj < 0 || jj >= h) continue;
          s += t[jj * w + i];
          n++;
        }
        a[j * w + i] = s / n;
      }
  };
  blur(vis, 2);
  blur(occ, 1);
  const out = new Uint8Array(w * h * 4);
  for (let k = 0; k < w * h; k++) {
    out[k * 4] = Math.round(vis[k] * 255);
    out[k * 4 + 1] = Math.round(occ[k] * 255);
    out[k * 4 + 3] = 255;
  }
  return out;
}
