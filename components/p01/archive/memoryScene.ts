/* H02.5 · La memoria vuelve a girar.
   An autonomous film in a resonance chamber. Scrolling into the section starts it; from there a
   narrative clock plays the four records in order (1998 → 2001), each with its own ceremony:
     R01 extracción · R02 orientación · R03 inscripción · R04 portada · R05 ficha · R06 relevo.
   The visitor can pause, pick a year or leave at any moment; the clock stops whenever the
   section is out of view. At the end the archive stays open for free exploration (no loop).

   Rendering: CSS 3D. The world element is transformed by the inverse of a look-at camera; every
   object is a few flat leaves. One key light, a raking light and a back light are evaluated per
   object per frame in JS, and each material answers them through compositor-only properties
   (opacity / transform of pre-painted layers), so nothing is re-rasterised while it moves. */

import { gsap } from "gsap";

export const ALBUMS = 4;

/* ---------- narrative clock ---------- */
const PRO = 4.2; // prologue: the chamber and the archive at rest
const ALB = 14; // one record
const FIN = 3.4; // finale: the archive complete
const A = (k: number) => PRO + k * ALB;
export const END = A(ALBUMS) + FIN;
// within a record (seconds from its start)
const R = { move: 0, r01: 1.2, r02: 3.1, r03: 4.4, r04: 6.0, r05: 7.6, out: 13.2 };
const SETTLED = 8.3; // where a direct selection lands when the clock is held

export type Phase = "inicio" | "r01" | "r02" | "r03" | "r04" | "r05" | "r06" | "final";
export function phaseAt(t: number): { phase: Phase; album: number } {
  if (t < PRO) return { phase: "inicio", album: 0 };
  if (t >= A(ALBUMS)) return { phase: "final", album: ALBUMS - 1 };
  const k = Math.floor((t - PRO) / ALB);
  const u = t - A(k);
  const phase: Phase = u < R.r01 && k > 0 ? "r06" : u < R.r02 ? "r01" : u < R.r03 ? "r02" : u < R.r04 ? "r03" : u < R.r05 ? "r04" : "r05";
  return { phase, album: k };
}

/* ---------- small math ---------- */
type V3 = [number, number, number];
const DEG = Math.PI / 180;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm = (a: V3): V3 => {
  const m = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / m, a[1] / m, a[2] / m];
};
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* CSS frame (y down). rotateY(ry) rotateX(rx) rotateZ(rz), applied right to left. */
type Frame = { c: V3; n: V3; u: V3; v: V3 };
function frameOf(x: number, y: number, z: number, rx: number, ry: number, rz: number): Frame {
  const [ax, ay, az] = [rx * DEG, ry * DEG, rz * DEG];
  const rot = (p: V3): V3 => {
    let [px, py, pz] = p;
    [px, py] = [px * Math.cos(az) - py * Math.sin(az), px * Math.sin(az) + py * Math.cos(az)];
    [py, pz] = [py * Math.cos(ax) - pz * Math.sin(ax), py * Math.sin(ax) + pz * Math.cos(ax)];
    [px, pz] = [px * Math.cos(ay) + pz * Math.sin(ay), -px * Math.sin(ay) + pz * Math.cos(ay)];
    return [px, py, pz];
  };
  return { c: [x, y, z], u: rot([1, 0, 0]), v: rot([0, 1, 0]), n: rot([0, 0, 1]) };
}

/* ---------- light rig (CSS frame, pointing from the surface toward the light) ----------
   KEY: directional, high and to the left, slightly cool neutral: it models every object.
   RAKE: very low, from the right; it only matters while it sweeps (R02–R03) and reveals relief.
   BACK: behind and above; separates silhouettes from the chamber. */
const KEY: V3 = norm([-0.55, -0.78, 0.6]);
const RAKE: V3 = norm([0.97, -0.12, 0.2]);
const BACK: V3 = norm([0.15, -0.55, -0.82]);

/* ---------- layout ---------- */
export type Dims = { W: number; H: number; S: number; P: number; D: number; mobile: boolean; hdr: number };
export function measure(stage: HTMLElement): Dims {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  const mobile = W <= 760;
  const hdr = parseFloat(getComputedStyle(stage).getPropertyValue("--hdr")) || 0;
  const S = mobile ? Math.min(W * 0.48, H * 0.27) : Math.min((H - hdr) * 0.42, W * 0.25);
  const D = 3.2; // contemplation distance (in S): at that distance a cover is drawn at S px
  return { W, H, S, P: D * S, D, mobile, hdr };
}

/* stations along the chamber; each record has its own place and its own variation */
type Station = {
  at: V3;
  jacket: { ry: number; rx: number; rz: number }; // the sleeve shows its archive back
  exit: [number, number]; // where the disc leaves the sleeve, in sleeve coordinates
  cover: V3; // composition, relative to the station
  coverRy: number;
  disc: V3;
  discTilt: [number, number];
  extCam: V3; // camera during the extraction, relative to the station
  arc: number; // camera arc on arrival (+ above, − below)
};
const STATIONS: Station[] = [
  {
    at: [0, 0, 0],
    jacket: { ry: 206, rx: -4, rz: 3 },
    exit: [-1, 0],
    cover: [-0.3, 0.17, 0.24],
    coverRy: 352,
    disc: [0.27, -0.19, 0],
    discTilt: [0, -7],
    extCam: [-1.05, -0.3, 2.3],
    arc: 0.3,
  },
  {
    at: [3.8, -0.08, -0.9],
    jacket: { ry: 160, rx: 3, rz: -2 },
    exit: [0, -1],
    cover: [0.31, 0.16, 0.24],
    coverRy: 8,
    disc: [-0.27, -0.2, 0],
    discTilt: [4, 7],
    extCam: [0.95, 0.15, 2.4],
    arc: -0.35,
  },
  {
    at: [7.5, 0.06, -0.25],
    jacket: { ry: 196, rx: 6, rz: -9 },
    exit: [1, 0.15],
    cover: [-0.33, 0.19, 0.25],
    coverRy: 355,
    disc: [0.25, -0.22, 0],
    discTilt: [-5, -5],
    extCam: [-0.6, -0.7, 2.35],
    arc: 0.55,
  },
  {
    at: [11.3, -0.04, -1.15],
    jacket: { ry: 152, rx: -3, rz: 6 },
    exit: [-0.72, -0.7],
    cover: [0.32, 0.18, 0.24],
    coverRy: 6,
    disc: [-0.26, -0.2, 0],
    discTilt: [3, 6],
    extCam: [1.1, -0.15, 2.25],
    arc: -0.2,
  },
];
const FLOOR_Y = 1.32; // CSS frame: below the records
const WALL_Z = -7.5;

/* ambient archive: loose sleeves and black records adrift in depth (H02.3 decomposition) */
type Ambient = { kind: "sleeve" | "black"; p: V3; r: V3; s: number; f: number; ph: number };
const AMBIENT: Ambient[] = (() => {
  const r = mulberry32(1998);
  const out: Ambient[] = [];
  const spots: V3[] = [
    [-2.6, -0.5, -2.6],
    [2.4, 0.6, -4.6],
    [6.6, -0.6, -3.9],
    [9.6, 0.45, -3.4],
    [14.2, -0.3, -3.6],
    [-1.4, 0.55, -4.6],
    [5.6, 0.75, -5.4],
  ];
  spots.forEach((p, i) => {
    out.push({
      kind: i % 2 ? "black" : "sleeve",
      p,
      r: [(r() - 0.5) * 30, (r() - 0.5) * 120, (r() - 0.5) * 40],
      s: 0.8 + r() * 0.2,
      f: 0.08 + r() * 0.08,
      ph: r() * 6.28,
    });
  });
  return out;
})();
export const AMBIENT_COUNT = AMBIENT.length;

/* acoustic fins: vertical baffles standing off the back wall (positions in S) */
export const FINS: { x: number; d: number }[] = [
  { x: -4.4, d: 1.3 },
  { x: -1.9, d: 0.8 },
  { x: 1.9, d: 1.1 },
  { x: 5.6, d: 0.8 },
  { x: 9.4, d: 1.2 },
  { x: 13.2, d: 0.9 },
  { x: 16.4, d: 1.3 },
];
/* The back wall is drawn in screen space (a 3D plane that large costs a full-screen composite
   of a huge layer every frame); its parallax is computed from the camera. It repeats every PX. */
const PX = 8.8; // 5 diffuser cycles = 4 membrane panels
const WALL = { x0: -2 * PX, x1: 2 * PX, y0: -4.2, y1: 3.4 };

/* ---------- textures, painted once ---------- */
function makeFiber() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (!g) return "none";
  const r = mulberry32(98);
  for (let k = 0; k < 1500; k++) {
    const x = r() * 256;
    const y = r() * 256;
    const len = 4 + r() * 20;
    const a = (r() - 0.5) * 0.3;
    g.strokeStyle = r() < 0.4 ? `rgba(255,252,242,${0.2 + r() * 0.2})` : `rgba(92,78,58,${0.1 + r() * 0.14})`;
    g.lineWidth = 0.5 + r() * 0.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  return `url(${c.toDataURL()})`;
}

/* The resonance chamber's back wall: a quadratic-residue diffuser (wells of prime-sequence
   depth) around a band of acoustic membrane where the records stand. Painted once, crisp. */
function paintWall(canvas: HTMLCanvasElement, S: number) {
  const k = 0.34; // canvas pixels per CSS pixel of the wall plane (it is seen from far away)
  const w = Math.round((WALL.x1 - WALL.x0) * S * k);
  const h = Math.round((WALL.y1 - WALL.y0) * S * k);
  if (canvas.width === w && canvas.height === h) return;
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  if (!g) return;
  const u = S * k; // one S in canvas pixels
  const yOf = (y: number) => (y - WALL.y0) * u;
  // base: deep graphite, a touch cooler at the top (no brown)
  const base = g.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, "#0b0c0e");
  base.addColorStop(0.5, "#121316");
  base.addColorStop(1, "#0a0b0c");
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  // diffuser wells above and below the membrane band: sequence n² mod 11
  const well = (u * PX) / 55; // 11 wells per cycle, 5 cycles per period

  const bands: [number, number][] = [
    [yOf(-4.2), yOf(-1.25)],
    [yOf(1.25), yOf(3.4)],
  ];
  for (const [y0, y1] of bands) {
    for (let i = 0, x = 0; x < w - 0.5; i++, x += well) {
      const depth = ((i * i) % 11) / 10; // 0 … 1
      const tone = Math.round(26 - depth * 14);
      g.fillStyle = `rgb(${tone},${tone + 1},${tone + 3})`;
      g.fillRect(Math.round(x), y0, Math.round(x + well) - Math.round(x) - 1, y1 - y0);
      // the lit cheek of each step (key light from the left), a precise line
      const next = (((i + 1) * (i + 1)) % 11) / 10;
      if (next < depth) {
        g.fillStyle = "rgba(210,216,224,0.10)";
        g.fillRect(Math.round(x + well) - 2, y0, 1, y1 - y0);
      } else {
        g.fillStyle = "rgba(0,0,0,0.5)";
        g.fillRect(Math.round(x + well) - 1, y0, 1, y1 - y0);
      }
    }
    // horizontal reveals: where the diffuser meets the band, a sharp shadow line and a lit lip
    g.fillStyle = "rgba(0,0,0,0.7)";
    g.fillRect(0, y0, w, 2);
    g.fillStyle = "rgba(220,226,232,0.08)";
    g.fillRect(0, y1 - 1, w, 1);
  }
  // above and below, the chamber dissolves into its own darkness (no hard edge on screen)
  const fadeTop = g.createLinearGradient(0, 0, 0, u * 0.9);
  fadeTop.addColorStop(0, "#08090b");
  fadeTop.addColorStop(1, "rgba(8,9,11,0)");
  g.fillStyle = fadeTop;
  g.fillRect(0, 0, w, u * 0.9);
  const fadeBot = g.createLinearGradient(0, h - u * 0.9, 0, h);
  fadeBot.addColorStop(0, "rgba(8,9,11,0)");
  fadeBot.addColorStop(1, "#08090b");
  g.fillStyle = fadeBot;
  g.fillRect(0, h - u * 0.9, w, u * 0.9);
  // the membrane band (MAT08): absorbent, darker, a woven micro-texture
  const m0 = yOf(-1.25);
  const m1 = yOf(1.25);
  g.fillStyle = "#0d0e10";
  g.fillRect(0, m0 + 2, w, m1 - m0 - 3);
  const tile = document.createElement("canvas");
  tile.width = 4;
  tile.height = 4;
  const t = tile.getContext("2d");
  if (t) {
    t.fillStyle = "rgba(200,206,214,0.05)";
    t.fillRect(0, 0, 2, 1);
    t.fillRect(2, 2, 2, 1);
    t.fillStyle = "rgba(0,0,0,0.35)";
    t.fillRect(2, 1, 2, 1);
    t.fillRect(0, 3, 2, 1);
    const pat = g.createPattern(tile, "repeat");
    if (pat) {
      g.fillStyle = pat;
      g.fillRect(0, m0 + 2, w, m1 - m0 - 3);
    }
  }
  // panel joints in the membrane every ~2.2 S: tensioned fabric meeting a thin frame
  for (let x = 0; x < w; x += u * (PX / 4)) {
    g.fillStyle = "rgba(0,0,0,0.6)";
    g.fillRect(Math.round(x), m0, 2, m1 - m0);
    g.fillStyle = "rgba(200,206,214,0.06)";
    g.fillRect(Math.round(x) + 2, m0, 1, m1 - m0);
  }
}

/* ---------- controller ---------- */
export type SceneState = { phase: Phase; album: number; playing: boolean; ended: boolean; started: boolean; held: boolean };
type Options = {
  section: HTMLElement;
  stage: HTMLElement;
  world: HTMLElement;
  reduced: boolean;
  onState: (s: SceneState) => void;
};

type AlbumState = {
  ext: number; // R01: how far the disc has left its sleeve (in S)
  orient: number; // R02: from the sleeve's plane to the composition
  flip: number; // R04: the sleeve turns and becomes the cover in front
  rest: number; // R06: steps back once the next record takes over
  lit: number; // L05 museum light on this station
  spin: number; // deg/s of the disc
  rot: number; // accumulated disc rotation
  glass: number;
  recoil: number; // the paper's reaction to the pull
};

export function createMemoryScene(opts: Options) {
  const { section, stage, world, reduced, onState } = opts;
  const forceHigh = new URLSearchParams(window.location.search).get("calidad") === "alta";
  const q = (sel: string) => Array.from(stage.querySelectorAll<HTMLElement>(sel));
  const one = (sel: string) => stage.querySelector<HTMLElement>(sel);

  const jackets = Array.from({ length: ALBUMS }, (_, k) => one(`[data-jacket="${k}"]`)!);
  const discs = Array.from({ length: ALBUMS }, (_, k) => one(`[data-disc="${k}"]`)!);
  const ledges = Array.from({ length: ALBUMS }, (_, k) => one(`[data-ledge="${k}"]`));
  const pools = Array.from({ length: ALBUMS }, (_, k) => one(`[data-pool="${k}"]`));
  const shadowsJ = Array.from({ length: ALBUMS }, (_, k) => one(`[data-shadow="j${k}"]`));
  const shadowsD = Array.from({ length: ALBUMS }, (_, k) => one(`[data-shadow="d${k}"]`));
  const ambients = Array.from({ length: AMBIENT_COUNT }, (_, i) => one(`[data-ambient="${i}"]`));
  const fins = q("[data-fin]");
  const wallEl = one("[data-wall]");
  const wallCanvas = stage.querySelector<HTMLCanvasElement>("canvas[data-wall-canvas]");
  const fichaEl = one("[data-ficha]");
  const headEl = one("[data-head]");
  const cutEl = one("[data-cut]");
  const indexEl = one("[data-index]");

  let dims = measure(stage);
  let time = 0;
  let playing = false;
  let started = false;
  let userPaused = false;
  let visible = false;
  let held = false; // a direct selection holds the clock at the settled composition
  let raf = 0;
  let last = 0;
  let master: gsap.core.Timeline | null = null;
  let quality = 0; // 0 full · 1 no ambient blur · 2 secondary elements off (never with ?calidad=alta)
  let slow = 0;
  let sampled = 0;
  let lastState = "";

  const cam = { cx: 0, cy: 0, cz: 0, lx: 0, ly: 0, lz: 0 };
  const glob = { rake: -1.3, rakeAmt: 0, back: 0.35, ficha: 0, head: 1, exposure: 0 };
  const al: AlbumState[] = Array.from({ length: ALBUMS }, () => ({ ext: 0, orient: 0, flip: 0, rest: 0, lit: 0, spin: 0, rot: 0, glass: 0, recoil: 0 }));
  // the camera is smoothed by a critically damped follow, so seeks glide instead of snapping
  const view = { pos: [0, 0, 0] as V3, look: [0, 0, 0] as V3, ready: false };

  const cache = new WeakMap<HTMLElement, Map<string, string>>();
  function put(el: HTMLElement | null, prop: string, value: string) {
    if (!el) return;
    let m = cache.get(el);
    if (!m) cache.set(el, (m = new Map()));
    if (m.get(prop) === value) return;
    m.set(prop, value);
    if (prop.startsWith("data-")) {
      if (value) el.setAttribute(prop, value);
      else el.removeAttribute(prop);
    } else if (prop === "transform") el.style.transform = value;
    else if (prop === "opacity") el.style.opacity = value;
    else if (prop === "visibility") el.style.visibility = value;
    else el.style.setProperty(prop, value);
  }

  /* camera views */
  const st = (k: number) => STATIONS[k];
  const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  function compCenter(k: number): V3 {
    const s = st(k);
    return add(s.at, [(s.cover[0] + s.disc[0]) / 2, (s.cover[1] + s.disc[1]) / 2, 0.1]);
  }
  /* contemplation: the composition sits left of the card (desktop) or above it (mobile) */
  function compView(k: number): { pos: V3; look: V3 } {
    const c = compCenter(k);
    const d = dims;
    // screen offset → world offset at the contemplation distance (scale 1 there)
    const ox = d.mobile ? 0 : (d.W * 0.13) / d.S;
    const oy = d.mobile ? (d.H * 0.205) / d.S : (-d.hdr * 0.25) / d.S;
    const side = k % 2 ? 1 : -1;
    return { pos: [c[0] + ox + side * 0.18, c[1] + oy - 0.12, c[2] + d.D], look: [c[0] + ox, c[1] + oy, c[2]] };
  }
  /* the exit direction in the world: the sleeve's own axes, turned as the sleeve is */
  function exitDir(k: number): V3 {
    const s = st(k);
    const F = frameOf(0, 0, 0, s.jacket.rx, s.jacket.ry, s.jacket.rz);
    return [F.u[0] * s.exit[0] + F.v[0] * s.exit[1], F.u[1] * s.exit[0] + F.v[1] * s.exit[1], F.u[2] * s.exit[0] + F.v[2] * s.exit[1]];
  }
  function extView(k: number): { pos: V3; look: V3 } {
    const s = st(k);
    const e = exitDir(k);
    const look = add(s.at, [e[0] * 0.15, e[1] * 0.15 + (dims.mobile ? 0.25 : 0), e[2] * 0.15]);
    return { pos: add(s.at, s.extCam), look };
  }
  function prologueView(): { pos: V3; look: V3 } {
    return dims.mobile ? { pos: [-3.2, -0.9, 5.6], look: [5.5, 0.15, -1.2] } : { pos: [-3.6, -0.75, 4.6], look: [6.5, 0.1, -1.4] };
  }
  /* the archive complete: an oblique view down the row of four compositions */
  function finalView(): { pos: V3; look: V3 } {
    return dims.mobile ? { pos: [-7.0, -0.8, 3.5], look: [8.0, 0.3, -1.0] } : { pos: [-4.5, -0.6, 4.2], look: [6.5, 0.1, -1.0] };
  }
  const setCam = (v: { pos: V3; look: V3 }) => ({ cx: v.pos[0], cy: v.pos[1], cz: v.pos[2], lx: v.look[0], ly: v.look[1], lz: v.look[2] });

  /* ---------- the film ---------- */
  function build() {
    master?.kill();
    dims = measure(stage);
    setVars();
    const m = gsap.timeline({ paused: true });
    const p0 = prologueView();
    Object.assign(cam, setCam(p0));
    m.set(cam, setCam(p0), 0);
    m.set(glob, { head: 1, ficha: 0, rake: -1.3, rakeAmt: 0, back: 0.35, exposure: 0 }, 0);
    // the chamber's light comes up; the camera drifts along the latent archive
    m.to(glob, { exposure: 1, duration: 2.2, ease: "power2.out" }, 0.1);
    m.to(cam, { ...setCam({ pos: add(p0.pos, [1.4, 0.2, -0.8]), look: add(p0.look, [-2.5, 0, 0]) }), duration: PRO, ease: "sine.inOut" }, 0);

    for (let k = 0; k < ALBUMS; k++) {
      const a = A(k);
      const s = st(k);
      const ev = extView(k);
      const cv = compView(k);
      const x = al[k];
      m.set(x, { ext: 0, orient: 0, flip: 0, rest: 0, lit: 0, spin: 0, glass: 0, recoil: 0 }, 0);

      // R06 (or arrival): the previous record yields; the camera travels in an arc
      if (k > 0) {
        const p = al[k - 1];
        m.to(p, { rest: 1, duration: 1.8, ease: "power2.inOut" }, a);
        m.to(p, { lit: 0.22, spin: 4, duration: 1.4, ease: "power1.out" }, a);
        m.to(glob, { ficha: 0, duration: 0.35, ease: "power1.in" }, a - 0.8);
      } else {
        m.to(glob, { head: 0.0, duration: 0.8, ease: "power1.inOut" }, a + 0.4);
      }
      m.to(
        cam,
        {
          keyframes: [
            { ...setCam({ pos: [lerp(ev.pos[0], k ? compView(k - 1).pos[0] : p0.pos[0] + 1.4, 0.45), ev.pos[1] - s.arc, ev.pos[2] + 0.9], look: ev.look }), duration: 0.8, ease: "sine.in" },
            { ...setCam(ev), duration: 0.9, ease: "sine.out" },
          ],
        },
        a,
      );
      m.to(x, { lit: 0.45, duration: 1.2, ease: "power1.inOut" }, a + 0.3);

      // R01 · extraction: a small anticipation, the pull, a pause, the release
      m.to(x, { ext: -0.03, duration: 0.25, ease: "power1.inOut" }, a + R.r01);
      m.to(x, { ext: 0.6, duration: 1.0, ease: "power2.out" }, a + R.r01 + 0.25);
      m.to(x, { ext: 1.12, duration: 0.65, ease: "power1.inOut" }, a + R.r01 + 1.3);
      m.to(x, { keyframes: [{ recoil: 1, duration: 0.3, ease: "power2.out" }, { recoil: 0, duration: 1.2, ease: "elastic.out(1, 0.45)" }] }, a + R.r01 + 0.25);
      // the camera follows the disc out of its sleeve
      const ed = exitDir(k);
      m.to(cam, { ...setCam({ pos: add(ev.pos, [ed[0] * 0.3, ed[1] * (dims.mobile ? 0.75 : 0.5), dims.mobile ? 0.6 : -0.15]), look: add(ev.look, [ed[0] * 0.45, ed[1] * 0.6, ed[2] * 0.45]) }), duration: 1.9, ease: "sine.inOut" }, a + R.r01);

      // R02 · orientation: the disc turns to face the visitor; the raking light starts its pass
      m.to(x, { orient: 1, duration: 1.7, ease: "power3.inOut" }, a + R.r02);
      m.to(x, { spin: 16, duration: 1.6, ease: "power1.in" }, a + R.r02 + 0.4);
      const discAt = add(s.at, s.disc);
      m.to(cam, { ...setCam({ pos: add(discAt, [s.disc[0] * 0.5, -0.1, 1.9]), look: discAt }), duration: 1.9, ease: "power2.inOut" }, a + R.r02);

      // R03 · inscription: the raking light crosses the disc; the engraving catches it
      m.set(glob, { rake: -1.3 }, a + R.r02 + 0.6);
      m.to(glob, { rakeAmt: 1, duration: 0.5, ease: "power1.out" }, a + R.r02 + 0.6);
      m.to(glob, { rake: 1.3, duration: 2.4, ease: "sine.inOut" }, a + R.r02 + 0.6);
      m.to(glob, { rakeAmt: 0, duration: 0.6, ease: "power1.in" }, a + R.r04 - 0.3);
      m.to(cam, { ...setCam({ pos: add(discAt, [s.disc[0] * 0.3 + 0.12, -0.05, 1.55]), look: add(discAt, [0, 0.05, 0]) }), duration: 1.7, ease: "sine.inOut" }, a + R.r03 + 0.1);
      m.to(glob, { back: 0.9, duration: 1.0, ease: "power1.inOut" }, a + R.r03);

      // R04 · the original cover arrives in front, asymmetric; the museum light finds it
      m.to(x, { flip: 1, duration: 1.6, ease: "power3.inOut" }, a + R.r04);
      m.to(x, { lit: 1, duration: 1.2, ease: "power1.inOut" }, a + R.r04 + 0.4);
      m.to(x, { glass: 1, duration: 0.6, ease: "power1.out" }, a + R.r04 + 1.2);
      m.to(x, { spin: 9, duration: 1.2, ease: "power1.out" }, a + R.r04);
      m.to(cam, { ...setCam(cv), duration: 1.9, ease: "power2.inOut" }, a + R.r04);
      m.to(glob, { back: 0.55, duration: 1.2 }, a + R.r04 + 0.6);

      // R05 · the card, once the composition is still; a slow breath of the camera meanwhile
      m.to(glob, { ficha: 1, duration: 0.5, ease: "power1.out" }, a + R.r05);
      m.to(cam, { ...setCam({ pos: add(cv.pos, [k % 2 ? -0.12 : 0.12, 0.03, -0.12]), look: cv.look }), duration: R.out - R.r05 - 0.1, ease: "sine.inOut" }, a + R.r05 + 0.1);
    }

    // finale: the last record yields, the camera steps back to show the archive complete
    const fv = finalView();
    const fa = A(ALBUMS);
    m.to(glob, { ficha: 0, duration: 0.35 }, fa - 0.8);
    m.to(al[ALBUMS - 1], { rest: 1, lit: 0.55, spin: 4, duration: 1.8, ease: "power2.inOut" }, fa);
    for (let k = 0; k < ALBUMS - 1; k++) m.to(al[k], { lit: 0.55, duration: 1.6 }, fa + 0.4);
    m.to(cam, { ...setCam(fv), duration: FIN - 0.2, ease: "power2.inOut" }, fa);
    m.to(glob, { head: 1, back: 0.6, duration: 1.2 }, fa + 1.4);
    m.set({}, {}, END);
    master = m;
    m.time(time, false);
    view.ready = false;
    render(0);
  }

  function setVars() {
    const S = dims.S;
    stage.style.setProperty("--S", `${S}px`);
    stage.style.setProperty("--persp", `${dims.P}px`);
    const fiber = makeFiberOnce();
    q("[data-fiber]").forEach((el) => {
      if (!el.style.backgroundImage) el.style.backgroundImage = fiber;
    });
    if (wallCanvas) paintWall(wallCanvas, S);
    if (wallEl) {
      // the wall's origin (x 0, y 0) sits at the screen centre before the camera moves it
      wallEl.style.width = `${(WALL.x1 - WALL.x0) * S}px`;
      wallEl.style.height = `${(WALL.y1 - WALL.y0) * S}px`;
      wallEl.style.marginLeft = `${WALL.x0 * S}px`;
      wallEl.style.marginTop = `${WALL.y0 * S}px`;
      wallEl.style.transformOrigin = `${-WALL.x0 * S}px ${-WALL.y0 * S}px`;
    }
    FINS.forEach((f, i) => {
      const el = fins[i];
      if (!el) return;
      // a baffle: its long side runs from the wall toward the room
      el.style.width = `${f.d * S}px`;
      el.style.height = `${(WALL.y1 - WALL.y0) * S}px`;
      el.style.transform = `translate3d(${f.x * S}px,${WALL.y0 * S}px,${(WALL_Z + f.d) * S}px) rotateY(90deg)`;
    });
    pools.forEach((el, k) => {
      if (!el) return;
      const c = compCenter(k);
      el.style.transform = `translate3d(${c[0] * S}px,${(c[1] - 0.1) * S}px,${(WALL_Z + 0.02) * S}px) scale(${(4.2 * S) / 400})`;
    });
    ledges.forEach((el, k) => {
      if (!el) return;
      const s = st(k);
      el.style.transform = `translate3d(${(s.at[0] + s.cover[0]) * S}px,${(s.at[1] + s.cover[1] + 0.515) * S}px,${(s.at[2] + s.cover[2] + 0.1) * S}px)`;
    });
  }
  let fiberUrl = "";
  const makeFiberOnce = () => (fiberUrl ||= makeFiber());

  /* ---------- poses ---------- */
  type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number };
  function jacketPose(k: number, now: number): Pose {
    const s = st(k);
    const x = al[k];
    const idle = Math.sin(now * 0.6 + k * 1.7) * 0.012;
    const f = smooth(clamp(x.flip, 0, 1));
    // R02: the sleeve steps back a little so the disc has the stage
    const back = smooth(clamp(x.orient, 0, 1)) * (1 - f);
    const p0: Pose = {
      x: s.at[0] - s.exit[0] * 0.08 * back,
      y: s.at[1] + idle - s.exit[1] * 0.06 * back,
      z: s.at[2] - 0.32 * back,
      rx: s.jacket.rx + x.recoil * 4,
      ry: s.jacket.ry - x.recoil * 3 * s.exit[0],
      rz: s.jacket.rz + x.recoil * 2.5,
    };
    const p1: Pose = { x: s.at[0] + s.cover[0], y: s.at[1] + s.cover[1] + idle * 0.3, z: s.at[2] + s.cover[2], rx: 0, ry: s.coverRy, rz: 0 };
    const arcX = Math.sin(Math.PI * f) * (s.cover[0] > 0 ? 0.55 : -0.55);
    const arcZ = Math.sin(Math.PI * f) * 0.55;
    const pose: Pose = {
      x: lerp(p0.x, p1.x, f) + arcX,
      y: lerp(p0.y, p1.y, f),
      z: lerp(p0.z, p1.z, f) + arcZ,
      rx: lerp(p0.rx, p1.rx, f),
      ry: lerp(p0.ry, p1.ry, f),
      rz: lerp(p0.rz, p1.rz, f),
    };
    return restOf(pose, x.rest, k);
  }
  function discPose(k: number, now: number): Pose {
    const s = st(k);
    const x = al[k];
    const jp = jacketPoseNoFlip(k, now);
    // in the sleeve's own plane, sliding out through its open side
    const F = frameOf(jp.x, jp.y, jp.z, jp.rx, jp.ry, jp.rz);
    const e = x.ext;
    const out: Pose = {
      x: jp.x + (F.u[0] * s.exit[0] + F.v[0] * s.exit[1]) * e,
      y: jp.y + (F.u[1] * s.exit[0] + F.v[1] * s.exit[1]) * e,
      z: jp.z + (F.u[2] * s.exit[0] + F.v[2] * s.exit[1]) * e,
      rx: jp.rx,
      ry: jp.ry,
      rz: jp.rz,
    };
    const o = smooth(clamp(x.orient, 0, 1));
    const comp: Pose = {
      x: s.at[0] + s.disc[0],
      y: s.at[1] + s.disc[1] + Math.sin(now * 0.5 + k) * 0.01,
      z: s.at[2] + s.disc[2],
      rx: s.discTilt[0],
      ry: s.discTilt[1] + nearestTurn(jp.ry, s.discTilt[1]),
      rz: 0,
    };
    // the turn is lifted toward the visitor so it never crosses its own sleeve
    const lift = Math.sin(Math.PI * o);
    const pose: Pose = {
      x: lerp(out.x, comp.x, o),
      y: lerp(out.y, comp.y, o) - lift * 0.12,
      z: lerp(out.z, comp.z, o) + lift * 0.45,
      rx: lerp(out.rx, comp.rx, o),
      ry: lerp(out.ry, comp.ry, o),
      rz: lerp(out.rz, 0, o),
    };
    return restOf(pose, x.rest, k);
  }
  // the turn toward the visitor goes the short way round
  function nearestTurn(from: number, to: number) {
    return Math.round((from - to) / 360) * 360;
  }
  function jacketPoseNoFlip(k: number, now: number): Pose {
    const s = st(k);
    const x = al[k];
    const idle = Math.sin(now * 0.6 + k * 1.7) * 0.012;
    return { x: s.at[0], y: s.at[1] + idle, z: s.at[2], rx: s.jacket.rx + x.recoil * 4, ry: s.jacket.ry - x.recoil * 3 * s.exit[0], rz: s.jacket.rz + x.recoil * 2.5 };
  }
  function restOf(p: Pose, rest: number, k: number): Pose {
    if (rest <= 0) return p;
    const r = smooth(clamp(rest, 0, 1));
    return { ...p, z: p.z - r * 0.7, y: p.y + r * 0.04, ry: p.ry + r * (k % 2 ? -10 : 10) };
  }

  /* ---------- light ---------- */
  type Lit = { lam: number; spec: number; graze: number; ha: number; hu: number; hv: number; front: boolean; lu: number; lv: number; rake: number; rim: number; F: Frame };
  function lightAt(p: Pose): Lit {
    const F = frameOf(p.x, p.y, p.z, p.rx, p.ry, p.rz);
    const V = norm(sub(view.pos, F.c));
    const front = dot(F.n, V) >= 0;
    const n: V3 = front ? F.n : [-F.n[0], -F.n[1], -F.n[2]];
    const lam = Math.max(0, dot(n, KEY));
    const H = norm([KEY[0] + V[0], KEY[1] + V[1], KEY[2] + V[2]]);
    const spec = Math.max(0, dot(n, H));
    const hu = dot(H, F.u) * (front ? 1 : -1);
    const hv = dot(H, F.v);
    // the combined light as seen across the surface (for relief): key plus a strong rake
    const ra = glob.rakeAmt;
    const L: V3 = norm([KEY[0] * 0.55 + RAKE[0] * ra * 1.6, KEY[1] * 0.55 + RAKE[1] * ra * 1.6, KEY[2] * 0.55 + RAKE[2] * ra * 1.6]);
    const lu = dot(L, F.u) * (front ? 1 : -1);
    const lv = dot(L, F.v);
    const graze = 1 - Math.abs(dot(n, L));
    const rake = ra * (1 - Math.abs(dot(n, RAKE)) * 0.6);
    const rim = glob.back * (0.35 + 0.65 * (1 - Math.abs(dot(n, V)))) * (0.6 + 0.4 * Math.max(0, -dot(F.n, BACK)));
    return { lam, spec, graze, ha: Math.atan2(hv, hu) / DEG, hu, hv, front, lu, lv, rake, rim, F };
  }

  /* ---------- per frame ---------- */
  function render(dt: number) {
    const now = performance.now() / 1000;
    const d = dims;
    const S = d.S;
    // camera: follow the timeline with a short critically damped lag
    const tp: V3 = [cam.cx, cam.cy, cam.cz];
    const tl: V3 = [cam.lx, cam.ly, cam.lz];
    if (!view.ready || dt === 0 || reduced) {
      view.pos = tp;
      view.look = tl;
      view.ready = true;
    } else {
      const a = 1 - Math.exp(-dt * 7);
      for (let i = 0; i < 3; i++) {
        view.pos[i] += (tp[i] - view.pos[i]) * a;
        view.look[i] += (tl[i] - view.look[i]) * a;
      }
    }
    const breathe = reduced ? 0 : 1;
    const pos: V3 = [view.pos[0] + Math.sin(now * 0.23) * 0.03 * breathe, view.pos[1] + Math.sin(now * 0.31) * 0.02 * breathe, view.pos[2]];
    const f = norm(sub(view.look, pos));
    const yaw = Math.atan2(f[0], -f[2]) / DEG;
    const pitch = Math.atan2(-f[1], Math.hypot(f[0], f[2])) / DEG;
    // back wall: the point straight ahead of the camera, at the wall's depth, goes to the centre
    if (wallEl) {
      const dw = Math.max(1, (pos[2] - WALL_Z) / Math.max(0.35, -f[2]));
      const wx = pos[0] + f[0] * dw;
      const wy = pos[1] + f[1] * dw;
      const sc = d.D / dw;
      const mx = ((((wx + PX / 2) % PX) + PX) % PX) - PX / 2;
      put(wallEl, "transform", `scale(${sc.toFixed(4)}) translate(${(-mx * S).toFixed(1)}px,${(-wy * S).toFixed(1)}px)`);
    }
    put(world, "transform", `translateZ(${d.P.toFixed(1)}px) rotateX(${pitch.toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg) translate3d(${(-pos[0] * S).toFixed(1)}px,${(-pos[1] * S).toFixed(1)}px,${(-pos[2] * S).toFixed(1)}px)`);

    const active = phaseAt(time).album;
    const lowQ = quality >= 2;
    for (let k = 0; k < ALBUMS; k++) {
      const x = al[k];
      if (!reduced) x.rot = (x.rot + x.spin * dt) % 360;
      else x.rot = 0;
      const jp = jacketPose(k, now);
      const dp = discPose(k, now);
      const jEl = jackets[k];
      const dEl = discs[k];
      put(jEl, "transform", `translate3d(${(jp.x * S).toFixed(1)}px,${(jp.y * S).toFixed(1)}px,${(jp.z * S).toFixed(1)}px) rotateY(${jp.ry.toFixed(2)}deg) rotateX(${jp.rx.toFixed(2)}deg) rotateZ(${jp.rz.toFixed(2)}deg)`);
      put(dEl, "transform", `translate3d(${(dp.x * S).toFixed(1)}px,${(dp.y * S).toFixed(1)}px,${(dp.z * S).toFixed(1)}px) rotateY(${dp.ry.toFixed(2)}deg) rotateX(${dp.rx.toFixed(2)}deg) rotateZ(${dp.rz.toFixed(2)}deg)`);
      put(dEl, "--spin", `${x.rot.toFixed(2)}deg`);

      const near = k === active || x.lit > 0.5;
      const dim = 0.55 * x.rest + (1 - glob.exposure) * 0.6;
      // the sleeve: paper on the back, the original cover on the front
      const jl = lightAt(jp);
      const presented = clamp((x.flip - 0.85) / 0.15, 0, 1); // fully turned: museum light, colour intact
      const jShade = clamp((1 - jl.lam) * 0.42 + dim + (1 - x.lit) * 0.18, 0, 0.9) * (1 - presented * (1 - x.rest * 0.6));
      put(jEl, "--shade", jShade.toFixed(2));
      put(jEl, "--fib", (Math.round((0.15 + 0.55 * clamp(jl.graze, 0, 1) + jl.rake * 0.3) * 10) / 10).toFixed(1));
      put(jEl, "--glass", (x.glass * (1 - x.rest * 0.5)).toFixed(2));
      put(jEl, "--gx", `${Math.round(clamp(-Math.cos(jl.ha * DEG) * 70, -60, 60))}%`);
      put(jEl, "--rim", Math.min(1, jl.rim).toFixed(2));
      const vu = dot(sub(view.pos, jl.F.c), jl.F.u);
      const vv = dot(sub(view.pos, jl.F.c), jl.F.v);
      const edgeOn = Math.abs(dot(jl.F.n, norm(sub(view.pos, jl.F.c)))) < 0.99;
      put(jEl, "data-ex", edgeOn ? (vu > 0 ? "r" : "l") : "");
      put(jEl, "data-ey", edgeOn ? (vv > 0 ? "b" : "t") : "");
      put(jEl, "data-glazed", x.glass > 0.01 ? "1" : "");

      // the red disc
      const dl = lightAt(dp);
      // incised letters: the wall facing the light is lit, the floor in shadow. Offsets in the
      // disc's own (spinning) frame, so the relief stays coherent with the light as it turns.
      const L2 = Math.hypot(dl.lu, dl.lv) || 1;
      const off = 0.0056 * S * (0.6 + 0.4 * clamp(dl.graze * 1.6, 0, 1));
      const ex = (-dl.lu / L2) * off;
      const ey = (-dl.lv / L2) * off;
      // rotate the light direction into the label's (spinning) coordinates
      const sr = x.rot * DEG;
      const lx = ex * Math.cos(sr) + ey * Math.sin(sr);
      const ly = -ex * Math.sin(sr) + ey * Math.cos(sr);
      put(dEl, "--ex", `${lx.toFixed(2)}px`);
      put(dEl, "--ey", `${ly.toFixed(2)}px`);
      put(dEl, "--etch", clamp(0.25 + dl.graze * 0.45 + dl.rake * 0.9, 0, 1).toFixed(2));
      put(dEl, "--spec", (dl.front ? clamp(0.18 + 0.82 * dl.spec ** 4 + dl.rake * 0.35, 0, 1) : 0).toFixed(2));
      put(dEl, "--ha", `${Math.round(dl.ha)}deg`);
      // mirror reflection of the key light: where the half-vector meets the plane
      put(dEl, "--hx", `${Math.round(clamp(dl.hu * 60, -45, 45))}%`);
      put(dEl, "--hy", `${Math.round(clamp(dl.hv * 60, -45, 45))}%`);
      put(dEl, "--gloss", (dl.front ? clamp(0.35 + 0.65 * dl.spec ** 2, 0, 1) : 0).toFixed(2));
      // the museum light is for the cover: the disc keeps its depth (never washed out)
      put(dEl, "--shade", clamp(0.1 + (1 - dl.lam) * 0.36 + dim, 0, 0.88).toFixed(2));
      put(dEl, "--rim", Math.min(1, dl.rim * (1 - x.rest * 0.5)).toFixed(2));
      // the raking band crosses in the disc's screen-stable direction
      put(dEl, "--rk", `${(glob.rake * 100).toFixed(1)}%`);
      put(dEl, "--rka", (dl.rake * (near ? 1 : 0)).toFixed(2));
      // contact shadow while the disc is still in its sleeve: a band at the sleeve's mouth
      const inside = clamp(1 - x.ext, 0, 1) * (1 - smooth(clamp(x.orient * 2, 0, 1)));
      // the sleeve's lip, seen from the disc: a line across the exit direction
      const ea = Math.atan2(st(k).exit[1], st(k).exit[0]) / DEG;
      put(dEl, "--ma", `${ea.toFixed(1)}deg`);
      put(dEl, "--mab", `${(180 - ea).toFixed(1)}deg`);
      put(dEl, "--mx", `${((0.5 - x.ext) * S).toFixed(1)}px`);
      put(dEl, "--inside", inside.toFixed(2));
      put(dEl, "data-lit", near && dl.front ? "1" : "");
      put(dEl, "data-show", x.ext > 0.005 || x.orient > 0 ? "1" : "");

      // L05 on the wall behind the composition, the enamel ledge, shadows on the floor
      put(pools[k], "opacity", (x.lit * 0.95 * glob.exposure).toFixed(2));
      const led = ledges[k];
      if (led) {
        const ledOn = smooth(clamp((x.flip - 0.6) / 0.4, 0, 1));
        put(led, "--on", ledOn.toFixed(2));
        put(led, "visibility", ledOn > 0.01 ? "visible" : "hidden");
        // the enamel highlight slides along the bar as the camera moves
        const lp: V3 = [st(k).at[0] + st(k).cover[0], st(k).at[1] + st(k).cover[1] + 0.515, st(k).at[2] + st(k).cover[2] + 0.1];
        const Vv = norm(sub(view.pos, lp));
        const Hh = norm([KEY[0] + Vv[0], KEY[1] + Vv[1], KEY[2] + Vv[2]]);
        put(led, "--lx", `${Math.round(clamp(230 - Hh[0] * 900, -20, 480))}%`);
        put(led, "--lspec", clamp(0.3 + Hh[2] * 0.8, 0.2, 1).toFixed(2));
      }
      shadow(shadowsJ[k], jp, 1, lowQ && !near);
      shadow(shadowsD[k], dp, 0.97, lowQ && !near || !(x.ext > 0.3 || x.orient > 0));
    }

    // ambient archive
    const fin = smooth(clamp((time - A(ALBUMS)) / 1.6, 0, 1));
    const calm = al.reduce((m, x) => Math.max(m, smooth(clamp(x.flip, 0, 1)) * (1 - x.rest)), 0);
    AMBIENT.forEach((a, i) => {
      const el = ambients[i];
      if (!el) return;
      if (lowQ) {
        put(el, "visibility", "hidden");
        return;
      }
      put(el, "visibility", "");
      const dy = reduced ? 0 : Math.sin(now * a.f * 6.28 + a.ph) * 0.04;
      const r = reduced ? 0 : Math.sin(now * a.f * 3 + a.ph) * 6;
      put(el, "transform", `translate3d(${(a.p[0] * S).toFixed(1)}px,${((a.p[1] + dy) * S).toFixed(1)}px,${(a.p[2] * S).toFixed(1)}px) rotateY(${(a.r[1] + r).toFixed(1)}deg) rotateX(${a.r[0].toFixed(1)}deg) rotateZ(${a.r[2].toFixed(1)}deg) scale(${a.s})`);
      const depth = Math.hypot(a.p[0] - pos[0], a.p[1] - pos[1], a.p[2] - pos[2]);
      put(el, "--amb", (1 - 0.75 * Math.max(fin, calm * 0.65)).toFixed(2));
      put(el, "--f", quality === 0 ? `blur(${clamp((depth - 3.2) * 0.9, 0, 4).toFixed(1)}px)` : "none");
      // secondary pieces step back while a record is presented (they never compete with it)
      put(el, "--shade", clamp(0.5 + calm * 0.35 + (1 - glob.exposure) * 0.5, 0, 0.94).toFixed(2));
    });

    // chamber light, back light, ficha, heading
    put(stage, "--exposure", glob.exposure.toFixed(2));
    put(fichaEl, "opacity", glob.ficha.toFixed(2));
    put(fichaEl, "visibility", glob.ficha > 0.01 ? "visible" : "hidden");
    put(fichaEl, "--settle", `${((1 - glob.ficha) * 14).toFixed(1)}px`);
    put(headEl, "--head", glob.head.toFixed(2));
    const ph = phaseAt(time);
    const prog = ph.phase === "inicio" ? 0 : ph.phase === "final" ? 1 : clamp((time - A(ph.album)) / ALB, 0, 1);
    put(indexEl, "--prog", prog.toFixed(3));
    report();
  }

  function shadow(el: HTMLElement | null, p: Pose, size: number, off: boolean) {
    if (!el) return;
    if (off) {
      put(el, "visibility", "hidden");
      return;
    }
    const S = dims.S;
    // project along the key light onto the floor
    const h = FLOOR_Y - p.y; // distance down to the floor
    const k = h / -KEY[1];
    const sx = p.x - KEY[0] * k;
    const sz = p.z - KEY[2] * k;
    const foot = 0.3 + 0.7 * Math.abs(Math.cos(p.ry * DEG));
    const spread = 0.8 + 0.3 * h;
    const sc = (S / 200) * size * spread;
    put(el, "visibility", "visible");
    put(el, "transform", `translate3d(${(sx * S).toFixed(1)}px,${(FLOOR_Y * S - 1).toFixed(1)}px,${(sz * S).toFixed(1)}px) rotateX(90deg) scale(${(sc * foot).toFixed(3)},${(sc * 0.5).toFixed(3)})`);
    put(el, "opacity", clamp(0.8 - h * 0.25, 0.15, 0.75).toFixed(2));
  }

  function report() {
    const { phase, album } = phaseAt(time);
    const ended = time >= END - 1e-3;
    const s: SceneState = { phase, album, playing, ended, started, held };
    const key = `${phase}|${album}|${playing}|${ended}|${started}|${held}`;
    section.dataset.phase = phase;
    section.dataset.album = String(album);
    section.dataset.playing = playing ? "1" : "0";
    if (key !== lastState) {
      lastState = key;
      onState(s);
    }
  }

  /* ---------- the clock ---------- */
  function tick() {
    raf = requestAnimationFrame(tick);
    const nowMs = performance.now();
    const dt = Math.min(0.1, (nowMs - last) / 1000 || 0);
    last = nowMs;
    if (playing && master) {
      time = Math.min(END, time + dt);
      master.time(time, false);
      if (time >= END) {
        playing = false;
      }
    }
    // quality governor: secondary elements go first, the records keep their materials
    if (!forceHigh && !reduced && dt > 0) {
      sampled++;
      if (dt > 1 / 24) slow++;
      if (sampled >= 50) {
        if (slow > sampled * 0.5 && quality < 2) {
          quality++;
          section.dataset.quality = quality === 1 ? "sin-desenfoque" : "secundarios-reducidos";
        }
        sampled = 0;
        slow = 0;
      }
    }
    render(dt);
  }

  function setPlaying(v: boolean) {
    playing = v && time < END;
    report();
  }

  /* visibility: start on entry, pause when out of view, resume when back */
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        visible = e.intersectionRatio >= 0.5;
        if (reduced) continue;
        if (visible && !started) {
          started = true;
          setPlaying(true);
        } else if (!visible && e.intersectionRatio < 0.3) {
          if (playing) setPlaying(false);
        } else if (visible && started && !userPaused && !held && time < END) {
          setPlaying(true);
        }
      }
    },
    { threshold: [0, 0.3, 0.5, 0.7] },
  );
  const onHidden = () => {
    if (document.hidden && playing) setPlaying(false);
    else if (!document.hidden && visible && started && !userPaused && !held && time < END) setPlaying(true);
  };

  function cut(apply: () => void) {
    if (reduced || !cutEl) {
      apply();
      return;
    }
    gsap.killTweensOf(cutEl);
    gsap
      .timeline()
      .to(cutEl, { autoAlpha: 1, duration: 0.18, ease: "power1.in" })
      .call(() => {
        apply();
        view.ready = false;
      })
      .to(cutEl, { autoAlpha: 0, duration: 0.36, ease: "power1.out" });
  }

  function seek(t: number) {
    time = clamp(t, 0, END);
    master?.time(time, false);
    // the disc rotation is a free variable; seeded so a jump lands on a readable inscription
    al.forEach((x) => (x.rot = 0));
  }

  const api = {
    build() {
      build();
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
      if (reduced) {
        // static: the settled composition of the first record, the card, no autoplay
        seek(A(0) + SETTLED);
        held = true;
        render(0);
      }
    },
    play() {
      userPaused = false;
      held = false;
      if (time >= END) seek(A(0));
      started = true;
      setPlaying(true);
    },
    pause() {
      userPaused = true;
      setPlaying(false);
    },
    toggle() {
      if (playing) api.pause();
      else api.play();
    },
    /* a year: during the film the cover arrives at once and the film continues from there;
       when paused, finished or in reduced motion it lands on the settled composition */
    select(album: number) {
      const k = (album + ALBUMS) % ALBUMS;
      started = true;
      const continuing = playing && !reduced;
      cut(() => {
        if (continuing) {
          seek(A(k) + R.r04 + 0.2);
          held = false;
        } else {
          seek(A(k) + SETTLED);
          held = true;
        }
        render(0);
        report();
      });
    },
    replay() {
      cut(() => {
        seek(A(0));
        userPaused = false;
        held = false;
        started = true;
        setPlaying(true);
      });
    },
    get state(): SceneState {
      const { phase, album } = phaseAt(time);
      return { phase, album, playing, ended: time >= END - 1e-3, started, held };
    },
    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      document.removeEventListener("visibilitychange", onHidden);
      master?.kill();
      if (cutEl) gsap.killTweensOf(cutEl);
    },
  };
  io.observe(section);
  document.addEventListener("visibilitychange", onHidden);
  // review only: lets the QA scripts pose the film at an exact time
  if (new URLSearchParams(window.location.search).has("revision")) {
    (window as unknown as { __memory: unknown }).__memory = {
      at(t: number) {
        playing = false;
        started = true;
        seek(t);
        view.ready = false;
        render(0);
      },
      get time() {
        return time;
      },
      get quality() {
        return quality;
      },
    };
  }
  return api;
}
export type MemoryScene = ReturnType<typeof createMemoryScene>;
