/*
 * H02.3 · El archivo vivo — descubrimiento dirigido.
 *
 * Tecnología: CSS 3D + GSAP (ya presente). Se comparó con una prueba aislada en
 * Three.js (ver docs/H02.3.md): igual geometría, oclusión y paralaje; el
 * desenfoque CSS da un rack focus más creíble que el de WebGL sin post-proceso,
 * rinde más y mantiene las portadas como <img> DOM accesibles y exactas.
 *
 * Tres capas de movimiento:
 *  1. Dirigido   — el scroll solicita capítulos (S01…S06) y empuja levemente la cámara.
 *  2. Autónomo   — una línea de tiempo maestra, gobernada por reloj, completa cada
 *                  capítulo aunque el visitante deje de desplazarse.
 *  3. Residual   — cada objeto (y la cámara) pasa por un muelle con masa propia:
 *                  retraso, inercia, sobreoscilación y reposo; reacción al paso de la cámara.
 *
 * Mundo en unidades de funda (1 = lado de una portada), eje Y hacia arriba.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type Kind = "cover" | "disc" | "sleeve";
export type SceneObject = { id: string; kind: Kind; album?: number };

/* The archive as it rests, front (nearest the visitor) to back. 1998 sits deep in the row. */
export const SCENE_OBJECTS: SceneObject[] = [
  { id: "d0", kind: "disc" },
  { id: "s0", kind: "sleeve" },
  { id: "d1", kind: "disc" },
  { id: "c3", kind: "cover", album: 3 },
  { id: "d2", kind: "disc" },
  { id: "c1", kind: "cover", album: 1 },
  { id: "s1", kind: "sleeve" },
  { id: "d3", kind: "disc" },
  { id: "c2", kind: "cover", album: 2 },
  { id: "d4", kind: "disc" },
  { id: "c0", kind: "cover", album: 0 },
  { id: "d5", kind: "disc" },
  { id: "s2", kind: "sleeve" },
  { id: "d6", kind: "disc" },
];

const N = SCENE_OBJECTS.length;

export const STAGES = ["s01", "s02", "s03", "s04", "s05", "s06"] as const;
export type StageId = (typeof STAGES)[number];

/* Chapter ends on the master clock (seconds at normal speed). */
const T = { s02: 4.4, s03: 9.4, s04: 13.0, s05: 15.6, end: 16.0 };
const BEAT_END = [0, T.s02, T.s03, T.s04, T.s05, T.end];
/* Scroll progress at which each next chapter is requested. */
const BEAT_AT = [0.05, 0.23, 0.44, 0.65, 0.85];

export function stageAt(t: number): StageId {
  if (t <= 0.02) return "s01";
  if (t <= T.s02 + 1e-6) return "s02";
  if (t <= T.s03 + 1e-6) return "s03";
  if (t <= T.s04 + 1e-6) return "s04";
  if (t <= T.s05 + 1e-6) return "s05";
  return "s06";
}
const segmentOf = (t: number) => STAGES.indexOf(stageAt(t));

/* ---------- deterministic variation ---------- */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(2003);
const between = (a: number, b: number) => a + (b - a) * rnd();
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, t: number) => {
  const u = clamp((t - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};
const wrap180 = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;
const heavy = (o: SceneObject) => o.kind !== "disc";
const scaleOf = (o: SceneObject) => (o.kind === "disc" ? 0.9 : o.kind === "sleeve" ? 0.97 : 1);

const ROW_GAP = 0.46;
const ROW_FRONT = 1.1;
const rowZ = (i: number) => ROW_FRONT - i * ROW_GAP;
const ZP = -5.4; // where the focal record finally stands
/* the focal record while it is still unknown: back turned, at the end of the corridor */
const PROT_HIDDEN = { x: 0.15, y: 0.06, z: ZP - 0.4, rx: -4, ry: -212, rz: 0, s: 1, shade: 0.6 };
/* the two objects the camera brushes past in S03 (foreground occlusion) */
const PASSERS = [2, 6];

type Params = {
  latent: { dx: number; ry: number; rx: number; rz: number };
  flank: { side: number; x: number; y: number; dz: number; ry: number; rx: number; rz: number };
  arc: { lift: number; swing: number; turn: number };
  jitter: number;
  dur: number;
  ring: { theta: number; r: number; y: number; speed: number; rz: number };
  idle: { f: number; ph: number; amp: number };
};
/* angle, track radius (outer: 1.5–1.85, clear of the cover track at 1), height */
const RING: [number, number, number][] = [
  [50, 1.71, 0.34],
  [74, 1.50, -0.42],
  [104, 1.75, 0.4],
  [148, 1.57, -0.3],
  [166, 1.85, 0.12],
  [206, 1.64, -0.36],
  [238, 1.54, 0.38],
  [262, 1.81, -0.1],
  [292, 1.60, 0.42],
  [316, 1.75, -0.4],
];
let ringCursor = 0;
const PARAMS: Params[] = SCENE_OBJECTS.map((o, i) => {
  const passer = PASSERS.indexOf(i);
  // the two foreground records sit on opposite sides so the camera weaves between them
  const side = passer >= 0 ? (passer === 0 ? 1 : -1) : i % 2 === 0 ? 1 : -1;
  const ring = o.kind === "cover" ? [0, 1, 0] : RING[ringCursor++ % RING.length];
  return {
    latent: { dx: between(-0.035, 0.035), ry: between(-36, -26), rx: between(-7, -3), rz: between(-1.6, 1.6) },
    flank: {
      side,
      // a corridor opens along the row's axis; two objects stay close to it on purpose
      x: passer >= 0 ? side * between(0.74, 0.8) : side * between(0.95, 2.1),
      y: passer >= 0 ? between(-0.05, 0.12) : between(-0.55, 0.7),
      dz: between(-0.08, 0.08),
      // covers turn their art away from the corridor: the visitor reads paper and spines, not titles
      ry: o.kind === "cover" ? side * between(118, 142) : -side * between(28, 62),
      rx: between(-12, 12),
      rz: between(-9, 9),
    },
    arc: { lift: between(0.12, 0.45), swing: between(-0.25, 0.25), turn: between(-30, 30) },
    jitter: between(0, 0.09),
    dur: heavy(o) ? between(1.8, 2.2) : between(1.05, 1.45),
    ring: { theta: ring[0], r: ring[1], y: ring[2], speed: between(0.32, 0.58), rz: between(-9, 9) },
    idle: { f: between(0.09, 0.19), ph: between(0, Math.PI * 2), amp: heavy(o) ? 0.009 : 0.016 },
  };
});

/* ---------- geometry ---------- */
export type Dims = { W: number; H: number; S: number; P: number; D: number; mobile: boolean; hdr: number; shiftX: number; shiftY: number };

export function measure(stage: HTMLElement): Dims {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  const mobile = W <= 760;
  const hdr = parseFloat(getComputedStyle(stage).getPropertyValue("--hdr")) || 0;
  const S = mobile ? Math.min(W * 0.62, H * 0.34) : Math.min((H - hdr) * 0.46, W * 0.27);
  const D = mobile ? 2.55 : 2.4; // camera distance (units) at which a sleeve is drawn at exactly S px
  const shiftX = mobile ? 0 : W * 0.19;
  const shiftY = mobile ? H * 0.11 : -hdr / 2;
  return { W, H, S, P: D * S, D, mobile, hdr, shiftX, shiftY };
}

type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number; shade: number };
const pose = (p: Partial<Pose>): Pose => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, shade: 0.3, ...p });

function latentPose(i: number): Pose {
  const o = SCENE_OBJECTS[i];
  const p = PARAMS[i].latent;
  const s = scaleOf(o);
  return pose({ x: p.dx, y: -(1 - s) / 2, z: rowZ(i), rx: p.rx, ry: p.ry, rz: p.rz, s, shade: o.kind === "cover" ? 0.74 : 0.34 });
}

function flankPose(i: number, protRow: number, d: Dims): Pose {
  const o = SCENE_OBJECTS[i];
  const f = PARAMS[i].flank;
  const behind = i > protRow;
  const spread = d.mobile ? 0.78 : 1;
  if (behind) {
    // records behind the chosen one fall back into the depth beyond it
    return pose({
      x: f.side * (1.1 + Math.abs(f.x) * 0.6) * spread,
      y: f.y * 0.8,
      z: ZP - 1.2 - (i - protRow) * 0.55,
      rx: f.rx,
      ry: f.ry * 0.6,
      rz: f.rz,
      s: scaleOf(o),
      shade: 0.5,
    });
  }
  return pose({
    x: f.x * spread,
    y: f.y,
    z: rowZ(i) + f.dz,
    rx: f.rx,
    ry: f.ry,
    rz: f.rz,
    s: scaleOf(o),
    shade: o.kind === "cover" ? 0.56 : 0.3,
  });
}

/* C06 orbit around the focal record; θ = 0 is the frontal, unaltered position. */
export function orbitPose(theta: number, r: number, y0: number, o: SceneObject, d: Dims, rz = 0): Pose {
  const t = (theta * Math.PI) / 180;
  const cover = o.kind === "cover";
  // one shared ellipse; ambient records ride an outer track (r ≥ 1.5) that never meets the covers' (r = 1)
  const Rx = d.mobile ? 1.35 : 1.9;
  const Rz = 1.5;
  const Ry = d.mobile ? 0.7 : 0.55;
  const back = (1 - Math.cos(t)) / 2;
  return pose({
    x: Rx * r * Math.sin(t),
    y: Ry * back - y0,
    z: ZP - Rz * r * (1 - Math.cos(t)) - (cover ? 0 : r - 0.35),
    ry: -wrap180(theta) * 0.42,
    rz: cover ? 0 : rz,
    s: scaleOf(o),
    shade: cover ? clamp(0.5 * back + 0.08 * Math.abs(Math.sin(t)), 0, 0.6) : clamp(0.2 + 0.4 * back + 0.16 * (r - 1), 0.1, 0.7),
  });
}
const COVER_SLOTS = [0, 122, 180, -122];
const slotAngle = (album: number, protagonist: number) => COVER_SLOTS[(album - protagonist + 4) % 4];
function finalPose(i: number, protagonist: number, ringOffset: number, d: Dims): Pose {
  const o = SCENE_OBJECTS[i];
  const p = PARAMS[i];
  if (o.kind === "cover") return orbitPose(slotAngle(o.album!, protagonist), 1, 0, o, d);
  return orbitPose(p.ring.theta + ringOffset * p.ring.speed, p.ring.r, p.ring.y, o, d, p.ring.rz);
}

/* ---------- camera path ---------- */
type V3 = [number, number, number];
function camKeys(d: Dims): { pos: V3; look: V3 }[] {
  const cx = d.shiftX / d.S;
  const cy = -d.shiftY / d.S;
  const far = d.mobile ? 1.38 : 1; // narrower phones step further back for the wide shots
  return [
    { pos: [3.0 * far, 0.62, 2.0 * far - (far - 1) * 1.2], look: [0, 0, -1.1] }, // S01 lateral
    { pos: [1.75 * far, 0.5, 3.2 * far], look: [0.1, 0.05, -2.0] }, // S02 the camera recoils as the archive opens
    { pos: [0.45, 0.22, 1.7], look: [0, 0.05, -3.0] }, // S03 entering the corridor
    { pos: [-0.12, 0.1, -0.4], look: [0.05, 0.03, -4.0] }, // S03 between the records
    { pos: [0.28, 0.08, -1.9], look: [0, 0, ZP] }, // S03 the record appears at the end
    { pos: [-1.35, 0.14, -2.75], look: [0, 0, ZP] }, // S04 curved approach
    { pos: [-0.42 + cx * 0.4, 0.04 + cy * 0.5, ZP + d.D * 1.16], look: [cx * 0.4, cy * 0.5, ZP] }, // S04 anticipation
    { pos: [cx, cy, ZP + d.D], look: [cx, cy, ZP] }, // S05 frontal, exact
  ];
}
function catmull(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}
function pathAt(keys: { pos: V3; look: V3 }[], u: number) {
  const n = keys.length;
  u = clamp(u, 0, n - 1);
  const i = Math.min(n - 2, Math.floor(u));
  const f = u - i;
  const g = (j: number) => keys[clamp(j, 0, n - 1)];
  const pos = [0, 1, 2].map((a) => catmull(g(i - 1).pos[a], g(i).pos[a], g(i + 1).pos[a], g(i + 2).pos[a], f)) as V3;
  const look = [0, 1, 2].map((a) => catmull(g(i - 1).look[a], g(i).look[a], g(i + 1).look[a], g(i + 2).look[a], f)) as V3;
  return { pos, look };
}

/* ---------- residual layer: damped springs ---------- */
class Spring {
  x = 0;
  v = 0;
  constructor(
    public k: number,
    public c: number,
  ) {}
  step(target: number, dt: number) {
    // semi-implicit Euler in ≤ 1/120 s sub-steps: a dropped frame never makes a spring overshoot
    const n = Math.ceil(dt * 120);
    const h = dt / n;
    for (let k = 0; k < n; k++) {
      const a = this.k * (target - this.x) - this.c * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
    if (Math.abs(target - this.x) < 1e-4 && Math.abs(this.v) < 1e-3) {
      this.x = target;
      this.v = 0;
    }
    return this.x;
  }
  snap(v: number) {
    this.x = v;
    this.v = 0;
  }
}
const spring = (k: number, zeta: number) => new Spring(k, 2 * zeta * Math.sqrt(k));
const DIMS = ["x", "y", "z", "rx", "ry", "rz", "s"] as const;

/* ---------- contact geometry (H02.3.1) ----------
   CSS 3D splits intersecting planes, so a sleeve passing through a disc reads as a cut.
   Each record is a flat polygon (square sleeve, 12-gon disc) in the CSS frame (y down);
   two polygons intersect when an edge of one pierces the other. */
type Frame = { c: V3; n: V3; u: V3; v: V3; r: number; disc: boolean; pts: V3[] };
const DEG = Math.PI / 180;
function frameOf(x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number, disc: boolean, grow = 1): Frame {
  const [ax, ay, az] = [rx * DEG, ry * DEG, rz * DEG];
  // CSS: rotateY(ry) rotateX(rx) rotateZ(rz) applied right to left
  const rot = (p: V3): V3 => {
    let [px, py, pz] = p;
    [px, py] = [px * Math.cos(az) - py * Math.sin(az), px * Math.sin(az) + py * Math.cos(az)];
    [py, pz] = [py * Math.cos(ax) - pz * Math.sin(ax), py * Math.sin(ax) + pz * Math.cos(ax)];
    [px, pz] = [px * Math.cos(ay) + pz * Math.sin(ay), -px * Math.sin(ay) + pz * Math.cos(ay)];
    return [px, py, pz];
  };
  const c: V3 = [x, -y, z];
  const u = rot([1, 0, 0]);
  const v = rot([0, 1, 0]);
  const n = rot([0, 0, 1]);
  const r = 0.5 * s * grow;
  const local: [number, number][] = disc
    ? Array.from({ length: 12 }, (_, k) => [Math.cos((k * Math.PI) / 6) * r, Math.sin((k * Math.PI) / 6) * r])
    : [[-r, -r], [r, -r], [r, r], [-r, r]];
  const pts = local.map(([a, b]) => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b, c[2] + u[2] * a + v[2] * b] as V3);
  return { c, n, u, v, r, disc, pts };
}
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function pierces(A: Frame, B: Frame) {
  for (let k = 0; k < B.pts.length; k++) {
    const p = B.pts[k];
    const q = B.pts[(k + 1) % B.pts.length];
    const da = dot(A.n, sub(p, A.c));
    const db = dot(A.n, sub(q, A.c));
    if (da * db > 0 || da === db) continue;
    const t = da / (da - db);
    const hit: V3 = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    const rel = sub(hit, A.c);
    const a = dot(rel, A.u);
    const b = dot(rel, A.v);
    if (A.disc ? a * a + b * b <= A.r * A.r : Math.abs(a) <= A.r && Math.abs(b) <= A.r) return true;
  }
  return false;
}
export function intersects(A: Frame, B: Frame) {
  const d = sub(A.c, B.c);
  const reach = (A.r + B.r) * 1.42;
  if (dot(d, d) > reach * reach) return false;
  return pierces(A, B) || pierces(B, A);
}

/* ---------- one key light (H02.4) ----------
   Upper-left-front, in world units (y up). Every material answers this same light: paper with
   diffuse brightness and grazing fibre, covers with a soft satin, vinyl with an anisotropic
   groove glint, enamel with a crisp highlight, glass with a sliding reflection, the floor with
   cast shadows. */
const LIGHT_W: V3 = (() => {
  const v: V3 = [-0.45, 0.78, 0.43];
  const m = Math.hypot(...v);
  return [v[0] / m, v[1] / m, v[2] / m];
})();
const LIGHT_C: V3 = [LIGHT_W[0], -LIGHT_W[1], LIGHT_W[2]]; // CSS frame (y down)
const FLOOR_Y = -1.45;

/* ---------- material textures (H02.4) ----------
   Drawn once into small bitmaps: an SVG turbulence background is re-rasterised far too often
   under 3D transforms, a bitmap is not. Seeded, so every visit shows the same paper and weave. */
let textures: { fiber: string; weave: string } | null = null;
function makeTextures() {
  if (textures) return textures;
  const r = mulberry32(98);
  const canvas = (w: number, h: number) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return [c, c.getContext("2d")!] as const;
  };
  // MAT05 fibre: short, mostly horizontal strands of warm brown and ivory, very low alpha
  const [fc, f] = canvas(256, 256);
  for (let k = 0; k < 1400; k++) {
    const x = r() * 256;
    const y = r() * 256;
    const len = 4 + r() * 22;
    const a = (r() - 0.5) * 0.35;
    const light = r() < 0.4;
    f.strokeStyle = light ? `rgba(255,250,236,${0.18 + r() * 0.2})` : `rgba(96,72,40,${0.1 + r() * 0.16})`;
    f.lineWidth = 0.5 + r() * 0.7;
    f.beginPath();
    f.moveTo(x, y);
    f.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    f.stroke();
  }
  for (let k = 0; k < 900; k++) {
    f.fillStyle = r() < 0.5 ? "rgba(80,60,36,.12)" : "rgba(255,248,230,.14)";
    f.fillRect(r() * 256, r() * 256, 1, 1);
  }
  // MAT08 weave breakup: low-frequency, low-contrast mottling (no visible tile)
  const [wc, w] = canvas(320, 320);
  const img = w.createImageData(320, 320);
  const grid = (n: number) => Array.from({ length: n * n }, () => r());
  const g1 = grid(8);
  const g2 = grid(20);
  const sample = (g: number[], n: number, x: number, y: number) => {
    const fx = (x / 320) * n;
    const fy = (y / 320) * n;
    const x0 = Math.floor(fx) % n;
    const y0 = Math.floor(fy) % n;
    const x1 = (x0 + 1) % n;
    const y1 = (y0 + 1) % n;
    const u = fx - Math.floor(fx);
    const v = fy - Math.floor(fy);
    const su = u * u * (3 - 2 * u);
    const sv = v * v * (3 - 2 * v);
    return lerp(lerp(g[y0 * n + x0], g[y0 * n + x1], su), lerp(g[y1 * n + x0], g[y1 * n + x1], su), sv);
  };
  for (let y = 0; y < 320; y++) {
    for (let x = 0; x < 320; x++) {
      const v = sample(g1, 8, x, y) * 0.65 + sample(g2, 20, x, y) * 0.35;
      const o = (y * 320 + x) * 4;
      img.data[o] = 6;
      img.data[o + 1] = 5;
      img.data[o + 2] = 4;
      img.data[o + 3] = Math.round(clamp((v - 0.35) * 1.4, 0, 1) * 120);
    }
  }
  w.putImageData(img, 0, 0);
  textures = { fiber: `url(${fc.toDataURL()})`, weave: `url(${wc.toDataURL()})` };
  return textures;
}

/* ---------- controller ---------- */
type Options = {
  section: HTMLElement;
  stage: HTMLElement;
  world: HTMLElement;
  ficha: HTMLElement;
  reduced: boolean;
  onStage: (s: StageId) => void;
  onSwap: (album: number) => void;
};

export function createArchiveScene(opts: Options) {
  const { section, stage, world, ficha } = opts;
  const els = SCENE_OBJECTS.map((o) => world.querySelector<HTMLElement>(`[data-obj="${o.id}"]`)!);
  const beam = stage.querySelector<HTMLElement>("[data-beam]");
  const cutEl = stage.querySelector<HTMLElement>("[data-cut]");
  const floorEl = world.querySelector<HTMLElement>("[data-floor]");
  const poolEl = world.querySelector<HTMLElement>("[data-pool]");
  const ledgeEl = world.querySelector<HTMLElement>("[data-ledge]");
  const shadowEls = SCENE_OBJECTS.map((o) => world.querySelector<HTMLElement>(`[data-shadow="${o.id}"]`));
  const membraneEl = stage.querySelector<HTMLCanvasElement>("canvas[data-membrane]");
  /* MAT08 is painted once into a canvas: as a CSS background it was re-rasterised every frame */
  function paintMembrane() {
    if (!membraneEl) return;
    const w = Math.ceil(dims.W * 1.08);
    const h = Math.ceil(dims.H * 1.08);
    if (membraneEl.width === w && membraneEl.height === h) return;
    membraneEl.width = w;
    membraneEl.height = h;
    const g = membraneEl.getContext("2d");
    if (!g) return;
    const vignette = () => {
      // the membrane recedes into penumbra toward the frame (painted in, not masked)
      g.globalCompositeOperation = "destination-in";
      const r = g.createRadialGradient(w * 0.55, h * 0.45, 0, w * 0.55, h * 0.45, Math.max(w, h) * 0.62);
      r.addColorStop(0, "#000");
      r.addColorStop(0.35, "#000");
      r.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = "source-over";
    };
    // micro-weave: threads pass over and under, so neighbouring rows are offset (a plain grid
    // of lines would read as scanlines)
    const tile = document.createElement("canvas");
    tile.width = 4;
    tile.height = 4;
    const t = tile.getContext("2d");
    if (t) {
      t.fillStyle = "rgba(255,240,220,0.035)";
      t.fillRect(0, 0, 2, 1);
      t.fillRect(2, 2, 2, 1);
      t.fillStyle = "rgba(0,0,0,0.13)";
      t.fillRect(2, 1, 2, 1);
      t.fillRect(0, 3, 2, 1);
      const weave = g.createPattern(tile, "repeat");
      if (weave) {
        g.fillStyle = weave;
        g.fillRect(0, 0, w, h);
      }
    }
    // the weave's slight irregularity, so no repetition can be read
    const img = new Image();
    img.onload = () => {
      const pat = g.createPattern(img, "repeat");
      if (!pat) return;
      g.fillStyle = pat;
      g.fillRect(0, 0, w, h);
      vignette();
    };
    img.src = makeTextures().weave.slice(4, -1);
  }
  let cutting = false;
  const coverIndex = (album: number) => SCENE_OBJECTS.findIndex((o) => o.album === album);
  const q = (sel: string) => Array.from(stage.querySelectorAll<HTMLElement>(sel));
  const scrims = q("[data-scrim]");
  const late = q("[data-late]");
  const early = q("[data-early]");
  const intro = q("[data-intro]");

  let dims = measure(stage);
  let keys = camKeys(dims);
  let protagonist = 0;
  let ringOffset = 0;
  let master: gsap.core.Timeline | null = null;
  let st: ScrollTrigger | null = null;
  let busy = false;
  let pending: number | null = null;
  let lastStage: StageId | null = null;
  let visible = true;
  let time = 0; // master clock
  let lastNow = 0;
  /* quality governor: depth-of-field blur is the costliest effect; a device that cannot
     hold ~24 fps while the scene moves keeps every movement and loses only the blur */
  const forceQuality = typeof window !== "undefined" && new URLSearchParams(window.location.search).get("calidad") === "alta";
  let blurOn = !opts.reduced;
  let slowFrames = 0;
  let sampled = 0;

  /* targets written by the timelines; displayed values come out of the springs */
  const targets: Pose[] = SCENE_OBJECTS.map((_, i) => latentPose(i));
  const springs = SCENE_OBJECTS.map((o) => {
    const h = heavy(o);
    return {
      x: spring(h ? 34 : 90, h ? 0.8 : 0.55),
      y: spring(h ? 34 : 90, h ? 0.8 : 0.55),
      z: spring(h ? 30 : 80, h ? 0.82 : 0.6),
      rx: spring(h ? 40 : 110, h ? 0.7 : 0.38),
      ry: spring(h ? 36 : 95, h ? 0.72 : 0.45),
      rz: spring(h ? 40 : 110, h ? 0.7 : 0.38),
      s: spring(60, 1),
    };
  });
  /* separation offsets (world units) that keep records from passing through each other */
  const sep = SCENE_OBJECTS.map(() => [0, 0, 0] as V3);
  const review = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("revision");
  let hitFrames = 0;
  let busySince = 0;
  let deepFrames = 0;
  // review-only switch to measure the separation layer against the bare choreography
  const sepOff = review && new URLSearchParams(window.location.search).get("sep") === "0";
  const scrimSpring = spring(30, 1);
  const cam = { u: 0, rack: 0, dim: 0, dolly: 0, side: 0 };
  const camSprings = { pos: [spring(42, 1), spring(42, 1), spring(42, 1)], look: [spring(50, 1), spring(50, 1), spring(50, 1)] };
  const focusSpring = spring(26, 1);
  let lean = 0; // directed layer: within-chapter dolly from the scroll position
  const leanSpring = spring(20, 1);

  const fichaHidden = () => ({ autoAlpha: 0, y: 14, clipPath: dims.mobile ? "inset(0% 0% 100% 0%)" : "inset(0% 100% 0% 0%)" });
  const fichaShown = { autoAlpha: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" };
  const echoOf = (album: number) => els[coverIndex(album)].querySelector<HTMLElement>("[data-echo]")!;

  function setVars() {
    // textures are written inline once: an image reached through a var() is re-resolved on every
    // style change of an ancestor and forces a repaint of the whole layer
    const tex = makeTextures();
    stage.querySelectorAll<HTMLElement>("[data-fiber]").forEach((el) => {
      if (!el.style.backgroundImage) el.style.backgroundImage = tex.fiber;
    });
    paintMembrane();
    stage.style.setProperty("--S", `${dims.S}px`);
    stage.style.setProperty("--prot-x", `${-dims.shiftX}px`);
    stage.style.setProperty("--prot-y", `${-dims.shiftY}px`);
    stage.style.setProperty("--persp", `${dims.P}px`);
    const S = dims.S;
    // the room is laid out in world units; its planes are small elements scaled up
    if (floorEl) floorEl.style.transform = `translate3d(0px,${-FLOOR_Y * S}px,${-5 * S}px) rotateX(90deg) scale(${(18 * S) / 1000})`;
    if (poolEl) poolEl.style.transform = `translate3d(0px,${(-FLOOR_Y - 0.01) * S}px,${(ZP - 0.25) * S}px) rotateX(90deg) scale(${(4.2 * S) / 600})`;
    if (ledgeEl) ledgeEl.style.transform = `translate3d(0px,${0.515 * S}px,${(ZP + 0.11) * S}px)`;
  }
  function report(s: StageId) {
    if (s === lastStage) return;
    lastStage = s;
    section.dataset.stage = s;
    opts.onStage(s);
  }

  /* ---------- the choreography (autonomous layer) ---------- */
  function buildMaster() {
    master?.kill();
    const d = dims;
    const p = protagonist;
    const protRow = coverIndex(p);
    const m = gsap.timeline({ paused: true, defaults: { ease: "none" } });
    const ir = { immediateRender: false };

    // camera: recoil (S02), travel (S03), curve + anticipation (S04), dolly with long settle (S05)
    m.fromTo(cam, { u: 0 }, { u: 1, duration: 3.9, ease: "power2.inOut" }, 0.3);
    m.fromTo(cam, { u: 1 }, { u: 4, duration: 4.9, ease: "sine.inOut", ...ir }, T.s02);
    m.fromTo(cam, { u: 4 }, { u: 6, duration: 2.7, ease: "power2.inOut", ...ir }, T.s03);
    m.fromTo(cam, { u: 6 }, { u: 6.05, duration: 0.9, ease: "sine.inOut", ...ir }, T.s03 + 2.7);
    m.fromTo(cam, { u: 6.05 }, { u: 7, duration: 1.7, ease: "expo.out", ...ir }, T.s04);
    // light and hierarchy
    m.fromTo(stage, { "--veil": 0.52 }, { "--veil": 0.24, duration: 3.6, ease: "sine.out" }, 0.4);
    m.fromTo(stage, { "--veil": 0.24 }, { "--veil": 0.42, duration: 1.6, ease: "sine.inOut", ...ir }, T.s04);
    // tweens that are a property's only owner render their from-state at build: GSAP otherwise reverts
    // to the pre-tween inline style when the playhead rewinds past their start (H02.3.1: lingering record card)
    m.fromTo(stage, { "--spot": 0 }, { "--spot": 1, duration: 1.3, ease: "power1.inOut" }, T.s04 + 0.2);
    m.fromTo(cam, { dim: 0 }, { dim: 1, duration: 1.3, ease: "power1.inOut" }, T.s04 + 0.2);
    if (beam) {
      m.fromTo(beam, { xPercent: -70, opacity: 0 }, { xPercent: -12, opacity: 0.6, duration: 0.9, ease: "power2.out" }, T.s04 + 0.05);
      m.fromTo(beam, { xPercent: -12, opacity: 0.6 }, { xPercent: 0, opacity: 0.26, duration: 1.1, ease: "sine.out", ...ir }, T.s04 + 0.95);
    }

    // S02: a reaction that travels down the row; each object anticipates, leaves on its own arc and settles
    SCENE_OBJECTS.forEach((o, i) => {
      const t = targets[i];
      const pr = PARAMS[i];
      const L = latentPose(i);
      const isP = i === protRow;
      const F: Pose = isP
        ? PROT_HIDDEN
        : flankPose(i, protRow, d);
      const start = 0.3 + i * 0.17 + pr.jitter + (heavy(o) ? 0.12 : 0);
      const dir = Math.sign(F.x - L.x) || 1;
      const ant: Pose = { ...L, x: L.x - dir * 0.05, rx: L.rx + 3, ry: L.ry - dir * 4, z: L.z + 0.03 };
      const antDur = heavy(o) ? 0.3 : 0.2;
      const mid: Pose = {
        ...F,
        x: lerp(L.x, F.x, 0.45) + pr.arc.swing,
        y: lerp(L.y, F.y, 0.5) + pr.arc.lift,
        z: lerp(L.z, F.z, 0.5),
        ry: lerp(L.ry, F.ry, 0.5) + pr.arc.turn,
        rx: lerp(L.rx, F.rx, 0.5),
        rz: lerp(L.rz, F.rz, 0.5),
        shade: lerp(L.shade, F.shade, 0.5),
      };
      const dur = isP ? 2.6 : pr.dur;
      m.fromTo(t, { ...L }, { ...ant, duration: antDur, ease: "sine.inOut" }, start);
      m.fromTo(t, { ...ant }, { ...mid, duration: dur * 0.42, ease: heavy(o) ? "power2.in" : "power1.in", ...ir }, start + antDur);
      m.fromTo(t, { ...mid }, { ...F, duration: dur * 0.58, ease: heavy(o) ? "power2.out" : "power3.out", ...ir }, start + antDur + dur * 0.42);
    });

    // S04: the archive gives way, nearest to the record first; the record turns, hesitates, waits
    const Pf = finalPose(protRow, p, ringOffset, d);
    const order = SCENE_OBJECTS.map((_, i) => i)
      .filter((i) => i !== protRow)
      .sort((a, b) => Math.abs(flankPose(a, protRow, d).z - ZP) - Math.abs(flankPose(b, protRow, d).z - ZP));
    const camZ = keys[4].pos[2];
    order.forEach((i, rank) => {
      const o = SCENE_OBJECTS[i];
      const F = finalPose(i, p, ringOffset, d);
      const A = flankPose(i, protRow, d);
      const at = T.s03 + 0.15 + rank * 0.13;
      const dur = heavy(o) ? 2.0 : 1.4;
      if (A.z > camZ - 0.6) {
        const side = Math.sign(A.x) || 1;
        const wing: Pose = { ...A, x: side * (3.4 + Math.abs(A.x) * 0.3), z: Math.max(A.z, camZ - 0.4), y: A.y * 0.6, ry: -side * 70, shade: 0.6 };
        m.fromTo(targets[i], { ...A }, { ...wing, duration: dur * 0.5, ease: "power1.in", ...ir }, at);
        m.fromTo(targets[i], { ...wing }, { ...F, duration: dur * 0.7, ease: "power2.out", ...ir }, at + dur * 0.5);
      } else {
        m.fromTo(targets[i], { ...A }, { ...F, duration: dur, ease: "power2.inOut", ...ir }, at);
      }
    });
    // S03: the record shows its paper back at the end of the corridor; S04: it turns to a steep
    // three-quarter, in shadow — its presence and red can be sensed, its identity is kept for S05
    const Pturn = PROT_HIDDEN;
    // it keeps turning the same way (art always away from the lens) and completes the turn in S05
    const Pwait = { ...Pf, ry: -296, rx: -1.5, shade: 0.74 };
    const Pant = { ...Pf, ry: -289, rx: -2, shade: 0.78 };
    m.fromTo(targets[protRow], { ...Pturn }, { ...Pwait, duration: 2.4, ease: "power2.inOut", ...ir }, T.s03 + 0.2);
    m.fromTo(targets[protRow], { ...Pwait }, { ...Pant, duration: 0.6, ease: "sine.inOut", ...ir }, T.s03 + 2.6);
    // S05: recognition — the record turns to face the visitor as the light reaches it
    m.fromTo(targets[protRow], { ...Pant }, { ...Pf, ry: Pf.ry - 360, shade: 0.62, duration: 1.4, ease: "power3.out", ...ir }, T.s04);
    m.fromTo(targets[protRow], { shade: 0.62 }, { shade: 0, duration: 1.1, ease: "power1.inOut", ...ir }, T.s04 + 0.35);
    const protEl = els[protRow];
    m.fromTo(protEl, { "--glass": 0 }, { "--glass": 1, duration: 0.5, ease: "power1.out" }, T.s04 + 1.4);
    m.fromTo(echoOf(p), { opacity: 0, scale: 1 }, { opacity: 0.8, duration: 0.15 }, T.s04 + 1.9);
    m.fromTo(echoOf(p), { opacity: 0.8, scale: 1 }, { opacity: 0, scale: 1.13, duration: 0.7, ease: "power2.out", ...ir }, T.s04 + 2.05);
    els.forEach((el, i) => {
      if (i !== protRow) gsap.set(el, { "--glass": 0 });
    });

    // interface rhythm
    m.fromTo(early, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.5 }, 0.1);
    m.fromTo(intro, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.6 }, T.s02 + 0.6);
    m.fromTo(ficha, fichaHidden(), { ...fichaShown, duration: 0.6, ease: "power2.out" }, T.s05 - 0.6);
    m.fromTo(late, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, T.s05);
    m.set({}, {}, T.end);
    master = m;
    m.time(time);
  }

  /* ---------- per-frame render ---------- */
  // write a style only when it changes: idle records cost no style recalculation
  const written = new Map<HTMLElement, Record<string, string>>();
  function put(el: HTMLElement, prop: string, value: string) {
    let w = written.get(el);
    if (!w) written.set(el, (w = {}));
    if (w[prop] === value) return;
    w[prop] = value;
    if (prop.startsWith("data-")) {
      if (value) el.setAttribute(prop, value);
      else el.removeAttribute(prop);
    } else if (prop === "transform") el.style.transform = value;
    else if (prop === "visibility") el.style.visibility = value;
    else if (value === "") el.style.removeProperty(prop);
    else el.style.setProperty(prop, value);
  }
  const view = { yaw: 0, pitch: 0, pos: [0, 0, 0] as V3 };
  function camTarget(now: number, dt = 1 / 60) {
    const { pos, look } = pathAt(keys, cam.u);
    // directed layer: a gentle dolly toward the look point while the visitor scrolls within a chapter
    const seg = segmentOf(time);
    const leanAmt = seg >= 4 ? 0 : leanSpring.step(lean, dt) * 0.16;
    const dir = [look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]];
    const len = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    const push = leanAmt + cam.dolly;
    // S01 breathing: the camera creeps while the archive waits
    const idle = opts.reduced || seg > 3 ? 0 : 1;
    const creep = idle * (time < 0.02 ? 0.05 * Math.sin(now * 0.00035) : 0);
    return {
      pos: [pos[0] + (dir[0] / len) * push + cam.side + creep, pos[1] + (dir[1] / len) * push + idle * 0.012 * Math.sin(now * 0.0006), pos[2] + (dir[2] / len) * push] as V3,
      look,
    };
  }

  function render(now: number, dt: number) {
    const d = dims;
    const S = d.S;
    const ct = camTarget(now, dt);
    const c = camSprings.pos.map((s, a) => s.step(ct.pos[a], dt)) as V3;
    const l = camSprings.look.map((s, a) => s.step(ct.look[a], dt)) as V3;
    const dx = l[0] - c[0];
    const dy = l[1] - c[1];
    const dz = l[2] - c[2];
    const yaw = Math.atan2(-dx, -dz);
    const pitch = Math.atan2(dy, Math.hypot(dx, dz));
    view.yaw = yaw;
    view.pitch = pitch;
    view.pos = c;
    world.style.transform =
      `translateZ(${d.P}px) rotateX(${(pitch * 180) / Math.PI}deg) rotateY(${(-yaw * 180) / Math.PI}deg) ` +
      `translate3d(${-c[0] * S}px,${c[1] * S}px,${-c[2] * S}px)`;

    const protRow = coverIndex(protagonist);
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const depthOf = (x: number, y: number, z: number) => {
      const vx = x - c[0];
      const vy = y - c[1];
      const vz = z - c[2];
      const z1 = vx * sy + vz * cy;
      return -(-vy * sp + z1 * cp);
    };
    // rack focus: near subject → passing object → the record (functions of the master clock)
    const subjA = 0;
    const subjB = PASSERS[1];
    const dA = depthOf(springs[subjA].x.x, springs[subjA].y.x, springs[subjA].z.x);
    const dB = depthOf(springs[subjB].x.x, springs[subjB].y.x, springs[subjB].z.x);
    const dP = depthOf(springs[protRow].x.x, springs[protRow].y.x, springs[protRow].z.x);
    let focus = lerp(dA, dB, smooth(T.s02 + 0.2, T.s02 + 1.4, time));
    focus = lerp(focus, dP, smooth(T.s02 + 3.0, T.s03 - 0.2, time));
    if (time >= T.s03) focus = dP;
    if (time >= T.s05 - 0.4) focus = d.D;
    focus = focusSpring.step(focus, dt);
    const blurK = (blurOn ? (time >= T.s05 ? 1.3 : 2.5) : 0) * (S / 340);

    const idleOn = !opts.reduced;
    let restless = 0;
    const tSec = now / 1000;
    SCENE_OBJECTS.forEach((o, i) => {
      const t = targets[i];
      const sp2 = springs[i];
      const isP = i === protRow;
      const pr = PARAMS[i];
      let tx = t.x;
      let ty = t.y;
      let tz = t.z;
      let try_ = t.ry;
      // cause and effect: the passing camera nudges nearby records aside
      if (!isP && time > 0.5 && time < T.s04) {
        const ox = tx - c[0];
        const oz = tz - c[2];
        const dist = Math.hypot(ox, oz);
        const R = 1.25;
        if (dist < R) {
          const k = (1 - dist / R) ** 2 * 0.24;
          tx += (ox / (dist || 1)) * k;
          tz += (oz / (dist || 1)) * k * 0.5;
          try_ += Math.sign(ox || 1) * k * 40;
        }
      }
      // the archive breathes: slow, unsynchronised float (never the record once it is found)
      const still = isP && time > T.s03 + 1.5;
      if (idleOn && !still) {
        const amp = pr.idle.amp * (time >= T.s05 ? 0.5 : 1);
        ty += amp * Math.sin(tSec * pr.idle.f * Math.PI * 2 + pr.idle.ph);
        try_ += amp * 60 * Math.sin(tSec * pr.idle.f * 1.7 + pr.idle.ph * 1.3);
      }
      const lock = isP && time >= T.s04;
      if (!lock) {
        tx += sep[i][0];
        ty += sep[i][1];
        tz += sep[i][2];
      }
      // rotateY(θ) ≡ rotateY(θ ± 360): a target that jumps a full turn must not spin the record
      for (const k of ["rx", "ry", "rz"] as const) {
        const tgt = k === "ry" ? try_ : t[k];
        if (Math.abs(tgt - sp2[k].x) > 180) sp2[k].x += 360 * Math.round((tgt - sp2[k].x) / 360);
      }
      const x = sp2.x.step(tx, dt);
      const y = sp2.y.step(ty, dt);
      const z = sp2.z.step(tz, dt);
      const rx = sp2.rx.step(t.rx, dt);
      const ry = sp2.ry.step(try_, dt);
      const rz = sp2.rz.step(t.rz, dt);
      const s = sp2.s.step(t.s, dt);
      if (o.kind === "cover") restless = Math.max(restless, Math.abs(tz - z), Math.abs(tx - x), Math.abs(sp2.x.v) + Math.abs(sp2.z.v));
      shown[i] = { x, y, z, rx, ry, rz, s };
      // where the record will be in ~0.15 s: the separation layer reacts before contact, not after
      const la = 0.26;
      ahead[i] = { x: x + sp2.x.v * la, y: y + sp2.y.v * la, z: z + sp2.z.v * la, rx: rx + sp2.rx.v * la, ry: ry + sp2.ry.v * la, rz: rz + sp2.rz.v * la, s };
      const el = els[i];
      put(el, "transform", `translate3d(${(x * S).toFixed(1)}px,${(-y * S).toFixed(1)}px,${(z * S).toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${s.toFixed(3)})`);
      const lit = lightObject(o, el, i, x, y, z, rx, ry, rz, s, isP);
      castShadow(i, x, y, z, ry, s);
      const depth = depthOf(x, y, z);
      const fog = clamp((depth - 3.4) * 0.08, 0, 0.32);
      // staging darkness + fog + the key light's diffuse term (the found record is exempt once revealed)
      const reveal = isP ? smooth(T.s04 + 0.3, T.s05 - 0.2, time) : 0;
      const shade = isP
        ? clamp(t.shade + fog * (1 - reveal) + lit * (1 - reveal), 0, 0.9)
        : clamp(t.shade + fog + cam.dim * 0.22 + lit, 0, 0.9);
      put(el, "--shade", shade.toFixed(2));
      const blur = isP && time >= T.s05 - 0.4 ? 0 : Math.min(6, Math.abs(depth - focus) * blurK);
      // whole-pixel steps: software rasterisers re-blur only when the step changes
      const q2 = Math.round(blur);
      put(el, "--f", q2 >= 1 ? `blur(${q2}px)` : "");
      // records that come too close to the lens fade instead of clipping through it
      const near = clamp((depth - 0.16) / 0.3, 0, 1);
      put(el, "--near", near >= 1 ? "" : near.toFixed(2));
      put(el, "visibility", near <= 0 ? "hidden" : "");
    });
    separate(dt, protRow);
    lightLedge();
    // legibility: a light sleeve near the lens raises the scrims behind the texts
    let glare = 0;
    SCENE_OBJECTS.forEach((o, i) => {
      if (o.kind === "disc") return;
      const p = shown[i];
      const depth = depthOf(p.x, p.y, p.z);
      if (depth > 0.1) glare = Math.max(glare, clamp((2.1 - depth) / 1.4, 0, 1));
    });
    const scrim = scrimSpring.step(time >= T.s05 ? 0 : glare, dt);
    for (const el of scrims) put(el, "--glare", scrim.toFixed(2));
    if (restless > 0.002) section.dataset.settling = "";
    else delete section.dataset.settling;
  }

  /* material response to the key light; returns the extra darkness from the diffuse term */
  function lightObject(o: SceneObject, el: HTMLElement, i: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number, isP: boolean) {
    const F = frameOf(x, y, z, rx, ry, rz, s, o.kind === "disc");
    const cc: V3 = [view.pos[0], -view.pos[1], view.pos[2]];
    const V = sub(cc, F.c);
    const vl = Math.hypot(V[0], V[1], V[2]) || 1;
    for (let k = 0; k < 3; k++) V[k] /= vl;
    const front = dot(F.n, V) >= 0;
    const n: V3 = front ? F.n : [-F.n[0], -F.n[1], -F.n[2]];
    const lam = Math.max(0, dot(n, LIGHT_C));
    const H: V3 = [LIGHT_C[0] + V[0], LIGHT_C[1] + V[1], LIGHT_C[2] + V[2]];
    const hl = Math.hypot(H[0], H[1], H[2]) || 1;
    for (let k = 0; k < 3; k++) H[k] /= hl;
    const nh = Math.max(0, dot(n, H));
    const hu = dot(H, F.u) * (front ? 1 : -1);
    const hv = dot(H, F.v);
    // of each pair of opposite edges only the one turned to the lens can be seen: draw just that one
    const vu = dot(V, F.u);
    const vv = dot(V, F.v);
    // far away an edge is under a pixel: not worth a layer
    const edgeOn = Math.abs(dot(F.n, V)) < 0.985 && vl < 7;
    put(el, "data-ex", edgeOn ? (vu > 0 ? "r" : "l") : "");
    put(el, "data-ey", edgeOn ? (vv > 0 ? "b" : "t") : "");
    if (o.kind === "disc") {
      // grooves glint along the radius parallel to the half-vector's projection
      put(el, "--ha", `${Math.round((Math.atan2(hv, hu) * 180) / Math.PI)}deg`);
      put(el, "--spec", (front ? 0.3 + 0.7 * nh ** 3 : 0).toFixed(2));
      put(el, "data-lit", front && vl < 9 ? "1" : "");
      return (1 - lam) * 0.18;
    }
    // paper: fibre reads when the light grazes the sheet, and almost vanishes face-on
    put(el, "--fib", (Math.round((0.18 + 0.62 * clamp(1 - lam * 1.25, 0, 1)) * 10) / 10).toFixed(1));
    if (o.kind === "cover") {
      const quiet = isP && time >= T.s04 + 0.3;
      const sp = quiet || !front ? 0 : 0.9 * nh ** 6;
      put(el, "--spec", sp.toFixed(2));
      put(el, "data-lit", sp > 0.03 ? "1" : "");
      put(el, "data-glazed", isP && time > T.s04 ? "1" : "");
      put(el, "--hx", `${Math.round(clamp(hu * 70, -60, 60))}%`);
      put(el, "--hy", `${Math.round(clamp(hv * 70, -60, 60))}%`);
      if (isP) put(el, "--gx", `${Math.round(clamp(-hu * 140, -60, 60))}%`);
      return isP ? (1 - lam) * 0.16 : (1 - lam) * 0.22;
    }
    return (1 - lam) * 0.24;
  }
  function depthOfShown(i: number) {
    const p = shown[i];
    const v = [p.x - view.pos[0], p.y - view.pos[1], p.z - view.pos[2]];
    const fwd = [-Math.sin(view.yaw) * Math.cos(view.pitch), Math.sin(view.pitch), -Math.cos(view.yaw) * Math.cos(view.pitch)];
    return v[0] * fwd[0] + v[1] * fwd[1] + v[2] * fwd[2];
  }
  /* soft shadow on the floor along the key light; it widens and fades with height */
  function castShadow(i: number, x: number, y: number, z: number, ry: number, s: number) {
    const el = shadowEls[i];
    if (!el) return;
    const h = y - FLOOR_Y;
    const k = h / LIGHT_W[1];
    const sx = x - LIGHT_W[0] * k;
    const sz = z - LIGHT_W[2] * k;
    const S = dims.S;
    const foot = 0.35 + 0.65 * Math.abs(Math.cos(ry * DEG));
    const spread = 0.8 + 0.32 * h;
    const sc = (S / 200) * s * spread;
    put(el, "transform", `translate3d(${(sx * S).toFixed(1)}px,${(-FLOOR_Y * S - 1).toFixed(1)}px,${(sz * S).toFixed(1)}px) rotateX(90deg) rotateZ(${(-ry * 0.5).toFixed(1)}deg) scale(${(sc * foot).toFixed(3)},${(sc * (0.45 + 0.4 * (1 - foot))).toFixed(3)})`);
    const op = clamp(0.75 - h * 0.17, 0.12, 0.7) * (shown[i] && depthOfShown(i) > 0.3 ? 1 : 0);
    put(el, "opacity", op.toFixed(2));
    put(el, "visibility", op < 0.05 ? "hidden" : "");
  }
  /* MAT06: the enamel ledge's highlight slides as the camera moves around it */
  function lightLedge() {
    if (!ledgeEl) return;
    const cc: V3 = [view.pos[0], -view.pos[1], view.pos[2]];
    const pos: V3 = [0, 0.515, ZP + 0.11];
    const V = sub(cc, pos);
    const vl = Math.hypot(V[0], V[1], V[2]) || 1;
    const H: V3 = [LIGHT_C[0] + V[0] / vl, LIGHT_C[1] + V[1] / vl, LIGHT_C[2] + V[2] / vl];
    const hl = Math.hypot(H[0], H[1], H[2]) || 1;
    // front face normal is +z: the glint sits where the half-vector leans along the bar
    put(ledgeEl, "--lx", `${Math.round(clamp(230 - (H[0] / hl) * 900, -20, 480))}%`);
    put(ledgeEl, "--lspec", clamp(0.25 + (H[2] / hl) * 0.9, 0.15, 0.95).toFixed(2));
  }

  /* residual layer, part two: overlapping records yield to each other by mass. Push when two
     slightly enlarged polygons touch, relax only when a wider margin is clear (no chatter). */
  const shown = SCENE_OBJECTS.map(() => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 }));
  const ahead = SCENE_OBJECTS.map(() => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 }));
  function separate(dt: number, protRow: number) {
    const fr = (src: typeof shown, g: number) =>
      src.map((p, i) => frameOf(p.x, p.y, p.z, p.rx, p.ry, p.rz, p.s, SCENE_OBJECTS[i].kind === "disc", g));
    const near = fr(ahead, 1.16);
    const wide = fr(ahead, 1.3);
    const exact = review ? fr(shown, 1) : null;
    const deep = review ? fr(shown, 0.88) : null;
    const touched = new Set<number>();
    let hit = false;
    let deepHit = false;
    for (let a = 0; a < N; a++) {
      for (let b = a + 1; b < N; b++) {
        if (deep && intersects(deep[a], deep[b])) deepHit = true;
        if (exact && intersects(exact[a], exact[b])) {
          hit = true;
          const log = ((window as unknown as { __hits?: string[] }).__hits ??= []);
          if (log.length < 400) log.push(`${time.toFixed(2)} ${SCENE_OBJECTS[a].id}-${SCENE_OBJECTS[b].id}${busy ? " busy" + Math.round(performance.now() - busySince) : ""}`);
        }
        if (intersects(wide[a], wide[b])) {
          touched.add(a);
          touched.add(b);
        }
        if (sepOff || !intersects(near[a], near[b])) continue;
        // direction in world units (y up) from a to b; fall back to a's normal when centred
        const ca = near[a].c;
        const cb = near[b].c;
        let d: V3 = [cb[0] - ca[0], -(cb[1] - ca[1]), cb[2] - ca[2]];
        let len = Math.hypot(d[0], d[1], d[2]);
        if (len < 1e-3) {
          d = [near[a].n[0], -near[a].n[1], near[a].n[2]];
          len = 1;
        }
        const lockA = a === protRow && time >= T.s04;
        const lockB = b === protRow && time >= T.s04;
        const ma = heavy(SCENE_OBJECTS[a]) ? 2 : 1;
        const mb = heavy(SCENE_OBJECTS[b]) ? 2 : 1;
        const wa = lockA ? 0 : lockB ? 1 : mb / (ma + mb);
        const wb = lockB ? 0 : lockA ? 1 : ma / (ma + mb);
        const k = 6 * dt;
        for (let j = 0; j < 3; j++) {
          sep[a][j] -= (d[j] / len) * k * wa;
          sep[b][j] += (d[j] / len) * k * wb;
        }
      }
    }
    const relax = Math.exp(-dt * 2.6);
    sep.forEach((v, i) => {
      const m = Math.hypot(v[0], v[1], v[2]);
      if (m > 1.2) for (let j = 0; j < 3; j++) v[j] *= 1.2 / m;
      if (touched.has(i)) return;
      v[0] *= relax;
      v[1] *= relax;
      v[2] *= relax;
    });
    if (hit) hitFrames++;
    if (deepHit) deepFrames++;
    if (review) {
      section.dataset.hits = String(hitFrames);
      section.dataset.deep = String(deepFrames);
    }
  }

  function snapAll() {
    sep.forEach((v) => v.fill(0));
    SCENE_OBJECTS.forEach((_, i) => DIMS.forEach((k) => springs[i][k].snap(targets[i][k])));
    const ct = camTarget(performance.now());
    camSprings.pos.forEach((s, a) => s.snap(ct.pos[a]));
    camSprings.look.forEach((s, a) => s.snap(ct.look[a]));
    focusSpring.snap(1e9);
  }

  /* ---------- directed layer: scroll → requested chapter ---------- */
  function requested() {
    if (!st) return { beat: 5, local: 0 };
    const p = st.progress;
    let beat = 0;
    while (beat < BEAT_AT.length && p >= BEAT_AT[beat]) beat++;
    const a = beat === 0 ? 0 : BEAT_AT[beat - 1];
    const b = beat < BEAT_AT.length ? BEAT_AT[beat] : 1;
    return { beat, local: clamp((p - a) / (b - a), 0, 1) };
  }

  function tick() {
    const now = performance.now();
    // the story clock follows real time (a slow device still finishes on schedule)
    const dt = Math.min(0.1, Math.max(1 / 240, (now - (lastNow || now)) / 1000 || 1 / 60));
    lastNow = now;
    if (!master) return;
    if (!busy && !opts.reduced) {
      const r = requested();
      lean = r.local;
      const goal = BEAT_END[r.beat];
      if (goal !== time) {
        if (!visible) {
          time = goal;
          master.time(time);
          snapAll();
        } else {
          const cur = segmentOf(time);
          const ahead = r.beat - cur;
          if (goal < time && (-ahead >= 2 || time - goal > 3.2)) {
            // going back more than a chapter is a clean cut (TR05), never a long rewind
            if (!cutting) cutTo();
          } else if (!cutting) {
            // a decision plays out at its own pace; catching up is quicker, one chapter back is brisk
            const rate = goal > time ? Math.min(4, 1 + 0.85 * Math.max(0, ahead - 1)) : 6;
            const step = dt * rate;
            time = goal > time ? Math.min(goal, time + step) : Math.max(goal, time - step);
            master.time(time);
          }
        }
      }
    }
    report(stageAt(time));
    if (visible) {
      if (blurOn && !forceQuality && time > 0.3 && time < T.s05 && sampled < 90) {
        sampled++;
        if (dt > 1 / 24) slowFrames++;
        if (sampled >= 45 && slowFrames > sampled * 0.5) {
          blurOn = false;
          section.dataset.quality = "reduced";
        }
      }
      render(now, dt);
    }
  }
  function cutTo() {
    cutting = true;
    const land = () => {
      time = BEAT_END[requested().beat];
      master?.time(time);
      snapAll();
      render(performance.now(), 1 / 60);
      report(stageAt(time));
    };
    if (!cutEl) {
      land();
      cutting = false;
      return;
    }
    gsap.timeline({ onComplete: () => void (cutting = false) })
      .to(cutEl, { autoAlpha: 1, duration: 0.16, ease: "power1.in" })
      .call(land)
      .to(cutEl, { autoAlpha: 0, duration: 0.34, ease: "power1.out" });
  }
  function killScroll() {
    st?.kill(false);
    st = null;
  }

  let io: IntersectionObserver | null = null;
  function build() {
    const keepTime = time;
    dims = measure(stage);
    keys = camKeys(dims);
    setVars();
    killScroll();
    if (!opts.reduced) {
      st = ScrollTrigger.create({ trigger: section, start: "top top", end: "bottom bottom" });
    }
    time = opts.reduced ? T.end : keepTime;
    if (!opts.reduced && keepTime === 0 && st) {
      // arriving mid-section (reload, deep link): settle at the requested chapter
      const r = requested();
      time = BEAT_END[r.beat];
    }
    buildMaster();
    snapAll();
    render(performance.now(), 1 / 60);
    report(stageAt(time));
    stage.dataset.ready = "true";
    if (!io) {
      io = new IntersectionObserver((e) => (visible = e[0].isIntersecting), { rootMargin: "120px 0px" });
      io.observe(section);
    }
    if (!opts.reduced) gsap.ticker.add(tick);
    else gsap.ticker.remove(tick);
  }

  /* Skip / direct access: land on the stable composition for the given record. */
  function jumpToEnd(album: number) {
    if (opts.reduced) {
      protagonist = album;
      opts.onSwap(album);
      buildMaster();
      snapAll();
      render(performance.now(), 1 / 60);
      return;
    }
    if (album !== protagonist) {
      protagonist = album;
      opts.onSwap(album);
    }
    time = T.end;
    buildMaster();
    if (st) window.scrollTo({ top: st.end, behavior: "instant" as ScrollBehavior });
    ScrollTrigger.update();
    snapAll();
    render(performance.now(), 1 / 60);
    report("s06");
  }

  /* S06 · orbital recomposition: same nodes, targets travel the orbit, springs add mass and settle. */
  function recompose(album: number) {
    if (busy) {
      pending = album;
      return;
    }
    if (album === protagonist) return;
    if (opts.reduced) {
      jumpToEnd(album);
      return;
    }
    busy = true;
    busySince = performance.now();
    section.dataset.busy = "true";
    pending = null;
    const from = protagonist;
    let steps = (album - from + 4) % 4;
    if (steps === 3) steps = -1;
    const dir = steps > 0 ? -1 : 1;
    const r = gsap.timeline({
      onComplete: () => {
        protagonist = album;
        time = T.end;
        buildMaster();
        busy = false;
        delete section.dataset.busy;
        if (pending !== null && pending !== album) recompose(pending);
        pending = null;
      },
    });
    r.to(ficha, { opacity: 0, y: 8, duration: 0.2, ease: "power1.in" }, 0);
    r.call(() => opts.onSwap(album), [], 0.22);
    // the camera yields a little and returns (it breathes with the orbit)
    r.to(cam, { dolly: -0.22, side: dir * 0.08, duration: 0.5, ease: "power2.out" }, 0);
    r.to(cam, { dolly: 0, side: 0, duration: 0.9, ease: "power2.inOut" }, 0.5);
    const order = [from, album, ...[0, 1, 2, 3].filter((a) => a !== from && a !== album)];
    order.forEach((a, k) => {
      const i = coverIndex(a);
      const o = SCENE_OBJECTS[i];
      const fromTheta = slotAngle(a, from);
      let target = slotAngle(a, album);
      if (dir < 0) while (target > fromTheta - 0.01) target -= 360;
      else while (target < fromTheta + 0.01) target += 360;
      const proxy = { theta: fromTheta };
      r.to(
        proxy,
        {
          theta: target,
          duration: 0.9 + k * 0.05,
          ease: k === 1 ? "power3.inOut" : "power2.inOut",
          onUpdate: () => {
            // each travelling cover takes its own height lane, so two sleeves never cross in one plane
            const k2 = Math.abs(proxy.theta - fromTheta) / Math.max(1e-3, Math.abs(target - fromTheta));
            const lane = [0.78, 0, -0.78, 0.78][k] * Math.sin(Math.PI * clamp(k2, 0, 1));
            Object.assign(targets[i], orbitPose(proxy.theta, 1, lane, o, dims));
          },
        },
        0.03 + k * 0.08,
      );
    });
    const ring = { off: ringOffset };
    const delta = dir * 55 * Math.abs(steps);
    r.to(
      ring,
      {
        off: ringOffset + delta,
        duration: 1.1,
        ease: "sine.inOut",
        onUpdate: () => {
          SCENE_OBJECTS.forEach((o, i) => {
            if (o.kind === "cover") return;
            const p = PARAMS[i];
            // the ring widens while the covers travel through it, then closes again
            const k = Math.abs(ring.off - ringOffset) / Math.max(1e-3, Math.abs(delta));
            const env = Math.sin(Math.PI * clamp(k, 0, 1));
            const P2 = orbitPose(p.ring.theta + ring.off * p.ring.speed, p.ring.r + env * 0.4, p.ring.y * (1 + env * 0.4), o, dims, p.ring.rz);
            // …and steps back in depth, out of the covers' path, before closing again
            P2.z -= env * 1.3;
            Object.assign(targets[i], P2);
          });
        },
        onComplete: () => {
          ringOffset = ring.off;
        },
      },
      0.06,
    );
    r.to(els[coverIndex(from)], { "--glass": 0, duration: 0.25 }, 0);
    r.call(() => els[coverIndex(album)].setAttribute("data-glazed", "1"), [], 0.95);
    r.to(els[coverIndex(album)], { "--glass": 1, duration: 0.35 }, 1.0);
    r.call(() => {
      gsap.fromTo(echoOf(album), { opacity: 0.8, scale: 1 }, { opacity: 0, scale: 1.13, duration: 0.86, ease: "power2.out" });
    }, [], 1.15);
    // the record card waits for the record to settle (springs need a moment after the tween)
    r.fromTo(ficha, { opacity: 0, y: 8, clipPath: fichaHidden().clipPath }, { ...fichaShown, duration: 0.38, ease: "power2.out" }, 1.25);
  }

  function destroy() {
    gsap.ticker.remove(tick);
    killScroll();
    io?.disconnect();
    master?.kill();
    gsap.killTweensOf([cam, ficha, stage, ...els]);
  }

  return {
    build,
    jumpToEnd,
    recompose,
    destroy,
    get stageNow() {
      return lastStage;
    },
    get busy() {
      return busy;
    },
  };
}

export type ArchiveScene = ReturnType<typeof createArchiveScene>;
