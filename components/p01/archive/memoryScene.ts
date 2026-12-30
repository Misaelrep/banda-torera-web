/* H02.6 · Dirección cinematográfica y materialidad escultórica.
   A 40-second autonomous film in a resonance chamber. Scrolling into the section starts it; the
   clock plays the four records in order (1998 → 2001), each in three lighting acts:
     latencia (silhouettes, rims) · descubrimiento (the light follows the disc out of its sleeve
     and finds the inscription) · revelación (disc and original cover, together, under glass).
   The visitor can pause, pick a year or leave at any moment; the clock stops whenever the
   section is out of view. At the end the archive stays open for free exploration (no loop).

   Rendering: CSS 3D with a look-at camera that travels along curved shots. Materials answer a
   shared light rig through compositor-only properties of layers painted once (canvas), so
   nothing is re-rasterised while it moves. A screen-space light field (one soft spot projected
   from the scene) carries the dramaturgy: penumbra outside, the story inside. */

import { gsap } from "gsap";

export const ALBUMS = 4;

/* ---------- narrative clock: 3.5 + 4 × 8.5 + 2.5 = 40 s ---------- */
const PRO = 3.5;
const ALB = 8.5;
const FIN = 2.5;
const A = (k: number) => PRO + k * ALB;
export const END = A(ALBUMS) + FIN;
// within a record (seconds from its start)
const R = { r01: 0.5, r02: 1.45, r03: 2.25, r04: 3.3, r05: 4.3 };
const SETTLED = 5.6; // where a direct selection lands when the clock is held

export type Phase = "inicio" | "r01" | "r02" | "r03" | "r04" | "r05" | "r06" | "final";
export function phaseAt(t: number): { phase: Phase; album: number } {
  if (t < PRO) return { phase: "inicio", album: 0 };
  if (t >= A(ALBUMS)) return { phase: "final", album: ALBUMS - 1 };
  const k = Math.min(ALBUMS - 1, Math.floor((t - PRO) / ALB));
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
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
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
   KEY: a single directional source, high and to the left, neutral: it models every object and
   casts every shadow (floor, cover on disc, sleeve lip), and the light field leans the same way.
   RAKE: very low and lateral; it only exists while it crosses a disc (R03). Its side alternates
   per record so the four inscriptions are not discovered identically.
   BACK: behind and above; it draws the silhouettes during latency. */
const KEY: V3 = norm([-0.55, -0.78, 0.6]);
const rakeOf = (side: number): V3 => norm([0.97 * side, -0.14, 0.2]);
const BACK: V3 = norm([0.15, -0.55, -0.82]);

/* ---------- layout ---------- */
export type Dims = { W: number; H: number; S: number; P: number; D: number; mobile: boolean; hdr: number; dpr: number };
export function measure(stage: HTMLElement): Dims {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  const mobile = W <= 760;
  const hdr = parseFloat(getComputedStyle(stage).getPropertyValue("--hdr")) || 0;
  const S = mobile ? Math.min(W * 0.43, H * 0.25) : Math.min((H - hdr) * 0.43, W * 0.25);
  const D = 3.2; // contemplation distance (in S): at that distance a cover is drawn at S px
  return { W, H, S, P: D * S, D, mobile, hdr, dpr: Math.min(2, window.devicePixelRatio || 1) };
}

/* stations along the chamber; one coreographic system, four variations */
type Station = {
  at: V3;
  jacket: { ry: number; rx: number; rz: number }; // the sleeve shows its archive back
  exit: [number, number]; // where the disc leaves the sleeve, in sleeve coordinates
  cover: V3; // composition, relative to the station
  coverRy: number;
  disc: V3;
  discTilt: [number, number];
  extCam: V3; // camera during the extraction, relative to the station
  bend: V3; // the arrival shot's curvature
  rake: number; // side of the raking light (+1 from the right, −1 from the left)
  pull: number; // extraction tempo (1 = reference)
};
const STATIONS: Station[] = [
  {
    at: [0, 0, 0],
    jacket: { ry: 206, rx: -4, rz: 3 },
    exit: [-1, 0],
    cover: [-0.3, 0.15, 0.26],
    coverRy: 352,
    disc: [0.3, -0.17, 0],
    discTilt: [0, -8],
    extCam: [-1.0, -0.28, 2.25],
    bend: [0.2, -0.35, 0.9],
    rake: 1,
    pull: 1,
  },
  {
    at: [3.8, -0.08, -0.9],
    jacket: { ry: 160, rx: 3, rz: -2 },
    exit: [0, -1],
    cover: [0.31, 0.15, 0.26],
    coverRy: 8,
    disc: [-0.3, -0.18, 0],
    discTilt: [4, 8],
    extCam: [0.85, 0.2, 2.35],
    bend: [0, 0.45, 1.1],
    rake: -1,
    pull: 0.85,
  },
  {
    at: [7.5, 0.06, -0.25],
    jacket: { ry: 196, rx: 6, rz: -9 },
    exit: [1, 0.15],
    cover: [-0.32, 0.17, 0.26],
    coverRy: 355,
    disc: [0.28, -0.2, 0],
    discTilt: [-5, -6],
    extCam: [-0.55, -0.62, 2.3],
    bend: [-0.3, -0.6, 0.7],
    rake: 1,
    pull: 1.15,
  },
  {
    at: [11.3, -0.04, -1.15],
    jacket: { ry: 152, rx: -3, rz: 6 },
    exit: [-0.72, -0.7],
    cover: [0.32, 0.16, 0.26],
    coverRy: 6,
    disc: [-0.29, -0.18, 0],
    discTilt: [3, 7],
    extCam: [1.05, -0.12, 2.2],
    bend: [0.25, 0.3, 1.3],
    rake: -1,
    pull: 0.95,
  },
];
const FLOOR_Y = 1.32; // CSS frame: below the records
/* where the trajectory leads: the lit depth beyond 2001 (the present, still to come) */
const PRESENT: V3 = [16.8, 0, -1.7];
const WALL_Z = -7.5;

/* ambient archive: loose sleeves and black records adrift in depth (H02.3 decomposition) */
type Ambient = { kind: "sleeve" | "black"; p: V3; r: V3; s: number; f: number; ph: number };
const AMBIENT: Ambient[] = (() => {
  const r = mulberry32(1998);
  const out: Ambient[] = [];
  const spots: V3[] = [
    [-2.6, -0.5, -2.6],
    [2.4, 0.6, -3.6],
    [6.6, -0.6, -3.5],
    [9.6, 0.45, -3.2],
    [14.2, -0.3, -3.4],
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

/* the chamber in planes: the diffuser wall (far), tensioned membrane panels standing off it (mid)
   and graphite columns between the stations (behind the records, never in front). All three are
   2.5D: flat screen-space layers placed by projecting their world position through the camera,
   so they keep exact parallax and occlusion order at the cost of a translate and a scale. */
export const PANELS: { x: number; z: number; w: number; y0: number; y1: number }[] = [
  { x: -3.4, z: -5.0, w: 1.7, y0: -2.0, y1: 1.32 },
  { x: 1.7, z: -5.4, w: 2.1, y0: -2.3, y1: 1.32 },
  { x: 5.8, z: -4.8, w: 1.6, y0: -1.8, y1: 1.32 },
  { x: 10.3, z: -5.3, w: 2.2, y0: -2.2, y1: 1.32 },
  { x: 14.6, z: -5.0, w: 1.7, y0: -2.0, y1: 1.32 },
];
export const COLUMNS: { x: number; z: number; w: number }[] = [
  { x: 1.9, z: -3.9, w: 0.4 },
  { x: 5.7, z: -4.1, w: 0.34 },
  { x: 9.5, z: -3.95, w: 0.42 },
  { x: 13.4, z: -4.1, w: 0.36 },
];
/* The back wall is drawn in screen space (a 3D plane that large costs a full-screen composite
   of a huge layer every frame); its parallax is computed from the camera. It repeats every PX. */
const PX = 8.8;
const WALL = { x0: -2 * PX, x1: 2 * PX, y0: -4.2, y1: 3.8 }; // the floor is painted below its foot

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

/* The red disc, painted once per size in two lightings of the same lacquer: "shadow" (deep
   wine, slightly violet; it keeps chroma where the light does not reach) and "lit" (scarlet,
   the polished land brighter than the grooves). The light is a cross-fade between the two, so
   the red is never greyed by a black veil. A third layer holds the anisotropic groove glint.
   Radii as fractions of the radius: label 0–0.33 · land 0.333–0.475 (carries the engraving) ·
   grooves 0.485–0.955 · rim.
   H02.6.1 · the grooves are no longer stroked rings (concentric strokes at ~1.3 px alias into a
   zone-plate moiré inside the texture itself). They are written per pixel as a band-limited
   sinusoid of the radius, pitch ≥ 2.4 texture px, so the texture carries no frequency it cannot
   hold. Three sizes are painted (1, ½, ¼) and each disc wears the one closest to its size on
   screen: the browser never has to shrink fine grooves, which is where the moiré came from. */
type DiscLevel = { base: string; lit: string; glint: string };
type DiscPaint = { levels: DiscLevel[]; px: number };
const TRACKS = [0.62, 0.74, 0.86];
const hash1 = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
type Pal = { crest: V3; valley: string; land: string; landHi: string; label: string; labelEdge: string; rimHi: string; rimLo: string; depth: string };
function discCanvas(px: number) {
  const c = document.createElement("canvas");
  c.width = c.height = px;
  return c;
}
/* groove relief: alpha of the crest colour over the valley; a smooth band between songs */
function grooveLayer(px: number, rgb: V3, amp: number, pitch: number) {
  const c = discCanvas(px);
  const g = c.getContext("2d")!;
  const img = g.createImageData(px, px);
  const d = img.data;
  const R = px / 2;
  const r0 = R * 0.485;
  const r1 = R * 0.952;
  for (let y = 0; y < px; y++) {
    const dy = y + 0.5 - R;
    for (let x = 0; x < px; x++) {
      const dx = x + 0.5 - R;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r < r0 - 1 || r > r1 + 1) continue;
      const f = r / R;
      let band = 0;
      for (const t of TRACKS) band = Math.max(band, 1 - clamp((Math.abs(f - t) * R - R * 0.0045) / 1.2, 0, 1));
      const u = r / pitch;
      const gi = Math.floor(u);
      // each groove its own depth (the music is louder or softer); each song its own sheen
      const song = f < TRACKS[0] ? 0 : f < TRACKS[1] ? 1 : f < TRACKS[2] ? 2 : 3;
      const ga = (0.7 + 0.3 * hash1(gi)) * (0.9 + 0.1 * hash1(song + 50));
      const prof = 0.5 + 0.5 * Math.cos(2 * Math.PI * u);
      const edge = clamp(r - r0 + 1, 0, 1) * clamp(r1 + 1 - r, 0, 1);
      // the band between songs is flat lacquer: crest tone, no relief
      const a = (prof * ga * (1 - band) + band * 0.85) * amp * edge;
      const i = (y * px + x) * 4;
      d[i] = rgb[0];
      d[i + 1] = rgb[1];
      d[i + 2] = rgb[2];
      d[i + 3] = Math.round(clamp(a, 0, 1) * 255);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
function discFace(px: number, pal: Pal, amp: number, pitch: number) {
  const c = discCanvas(px);
  const g = c.getContext("2d")!;
  const R = px / 2;
  g.translate(R, R);
  g.fillStyle = pal.valley;
  g.beginPath();
  g.arc(0, 0, R * 0.955, 0, Math.PI * 2);
  g.fill();
  g.drawImage(grooveLayer(px, pal.crest, amp, pitch), -R, -R);
  // depth of the lacquer: deeper toward the rim
  const dg = g.createRadialGradient(0, 0, R * 0.5, 0, 0, R * 0.955);
  dg.addColorStop(0, "rgba(0,0,0,0)");
  dg.addColorStop(1, pal.depth);
  g.fillStyle = dg;
  g.beginPath();
  g.arc(0, 0, R * 0.955, 0, Math.PI * 2);
  g.fill();
  // rim: a rounded bevel, a lit crest, the lip
  const rg = g.createRadialGradient(0, 0, R * 0.952, 0, 0, R);
  rg.addColorStop(0, pal.valley);
  rg.addColorStop(0.25, pal.rimHi);
  rg.addColorStop(0.7, pal.rimLo);
  rg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = rg;
  g.beginPath();
  g.arc(0, 0, R, 0, Math.PI * 2);
  g.arc(0, 0, R * 0.952, 0, Math.PI * 2, true);
  g.fill();
  // land: smooth and polished, a soft dished profile
  const lg = g.createRadialGradient(0, 0, R * 0.333, 0, 0, R * 0.485);
  lg.addColorStop(0, pal.land);
  lg.addColorStop(0.55, pal.landHi);
  lg.addColorStop(0.92, pal.land);
  lg.addColorStop(1, pal.labelEdge);
  g.fillStyle = lg;
  g.beginPath();
  g.arc(0, 0, R * 0.485, 0, Math.PI * 2);
  g.fill();
  // label: bead-blasted, matte; a fine micro-grain
  g.fillStyle = pal.label;
  g.beginPath();
  g.arc(0, 0, R * 0.33, 0, Math.PI * 2);
  g.fill();
  const gr = mulberry32(33);
  for (let i = 0; i < px * 3; i++) {
    const a = gr() * Math.PI * 2;
    const rr = Math.sqrt(gr()) * R * 0.325;
    g.fillStyle = gr() < 0.5 ? "rgba(255,200,190,0.05)" : "rgba(0,0,0,0.08)";
    g.fillRect(Math.cos(a) * rr, Math.sin(a) * rr, 1, 1);
  }
  g.strokeStyle = pal.labelEdge;
  g.lineWidth = R * 0.008;
  g.beginPath();
  g.arc(0, 0, R * 0.333, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = "#050203";
  g.beginPath();
  g.arc(0, 0, R * 0.019, 0, Math.PI * 2);
  g.fill();
  return c;
}
/* anisotropic glint, per pixel: on groove crests, two opposed lobes along the half-vector (the
   CSS rotates the layer to it). Tonally layered: a near-white hot core, a peach body, a broad
   scarlet shoulder and a deep crimson tail, so the light reads the grooves across a wide sector
   and the lacquer tints its own reflection. The flat bands between songs mirror the core as a
   continuous line; the rim crest catches the lobes wider. */
function glintLayer(px: number, amp: number, pitch: number) {
  const c = discCanvas(px);
  const g = c.getContext("2d")!;
  const img = g.createImageData(px, px);
  const d = img.data;
  const R = px / 2;
  const cols: [V3, number, number][] = [
    [[255, 242, 230], 0.012, 1.0], // core
    [[255, 158, 120], 0.034, 0.62], // body
    [[226, 52, 38], 0.1, 0.3], // shoulder
    [[128, 10, 24], 0.2, 0.16], // tail
  ];
  for (let y = 0; y < px; y++) {
    const dy = y + 0.5 - R;
    for (let x = 0; x < px; x++) {
      const dx = x + 0.5 - R;
      const r = Math.sqrt(dx * dx + dy * dy);
      const f = r / R;
      if (f < 0.48 || f > 0.985) continue;
      let t = Math.atan2(dy, dx) / (2 * Math.PI);
      t = t - Math.floor(t);
      const dd = Math.min(t, Math.abs(t - 0.5), 1 - t); // turns from the nearest lobe
      let band = 0;
      for (const tk of TRACKS) band = Math.max(band, 1 - clamp((Math.abs(f - tk) * R - R * 0.0045) / 1.2, 0, 1));
      const rim = f > 0.955 ? clamp(1 - Math.abs(f - 0.966) * R / (R * 0.012 + 0.8), 0, 1) : 0;
      const u = r / pitch;
      const crest = f <= 0.952 ? (0.5 + 0.5 * Math.cos(2 * Math.PI * u)) * (0.75 + 0.25 * hash1(Math.floor(u) + 9)) : 0;
      const relief = Math.max(crest * (1 - band), band * 0.9, rim);
      let A = 0;
      let cr = 0;
      let cg = 0;
      let cb = 0;
      for (const [rgb, w, k] of cols) {
        const e = Math.exp(-(dd / w) * (dd / w)) * k * (band > 0.5 || rim > 0 ? (w > 0.05 ? 0.4 : 1) : 1);
        A += e;
        cr += rgb[0] * e;
        cg += rgb[1] * e;
        cb += rgb[2] * e;
      }
      if (A <= 0.002) continue;
      const a = clamp(A * relief * amp, 0, 1);
      const i = (y * px + x) * 4;
      d[i] = cr / A;
      d[i + 1] = cg / A;
      d[i + 2] = cb / A;
      d[i + 3] = Math.round(a * 255);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
const SHADOW_PAL: Pal = { crest: [74, 9, 23], valley: "#31050f", land: "#4a0815", landHi: "#5a0a19", label: "#3a0611", labelEdge: "#1e020a", rimHi: "#6a0c1a", rimLo: "#2a030b", depth: "rgba(14,0,8,0.45)" };
const LIT_PAL: Pal = { crest: [212, 44, 48], valley: "#94131f", land: "#c01b24", landHi: "#de3733", label: "#a8151e", labelEdge: "#4a050d", rimHi: "#f0644f", rimLo: "#7a0a12", depth: "rgba(40,0,6,0.35)" };
async function toUrl(c: HTMLCanvasElement): Promise<string> {
  const blob = await new Promise<Blob | null>((res) => c.toBlob(res));
  return blob ? `url(${URL.createObjectURL(blob)})` : `url(${c.toDataURL()})`;
}
/* sizes 1, ½, ¼ of px; the groove pitch is a fixed few texture pixels so smaller sizes hold
   fewer, never finer, grooves (and softer ones: their relief fades with the size) */
const LEVEL_SCALE = [1, 0.5, 0.25];
async function paintDisc(px: number): Promise<DiscPaint> {
  const levels: DiscLevel[] = [];
  for (let l = 0; l < LEVEL_SCALE.length; l++) {
    const n = Math.max(64, Math.round(px * LEVEL_SCALE[l]));
    const pitch = Math.max(3.2, n / 240);
    const fade = [1, 0.8, 0.55][l];
    const [base, lit, glint] = await Promise.all([
      toUrl(discFace(n, SHADOW_PAL, 0.85 * fade, pitch)),
      toUrl(discFace(n, LIT_PAL, 0.7 * fade, pitch)),
      toUrl(glintLayer(n, fade, pitch)),
    ]);
    levels.push({ base, lit, glint });
  }
  return { levels, px };
}

/* The resonance chamber's back wall: a quadratic-residue diffuser (wells of prime-sequence
   depth) around a band of acoustic membrane. Quiet and large-scaled: it must read as depth
   seen in penumbra, not as a pattern. Painted once, crisp. */
function paintWall(canvas: HTMLCanvasElement, S: number) {
  const k = 0.3;
  const w = Math.round((WALL.x1 - WALL.x0) * S * k);
  const h = Math.round((WALL.y1 - WALL.y0) * S * k);
  if (canvas.width === w && canvas.height === h) return;
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  if (!g) return;
  const u = S * k;
  const yOf = (y: number) => (y - WALL.y0) * u;
  const base = g.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, "#08090b");
  base.addColorStop(0.5, "#0f1013");
  base.addColorStop(1, "#08090a");
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  const well = (u * PX) / 33; // 11 wells per cycle, 3 cycles per period: larger, calmer
  const bands: [number, number][] = [
    [yOf(-3.6), yOf(-1.35)],
  ];
  for (const [y0, y1] of bands) {
    for (let i = 0, x = 0; x < w - 0.5; i++, x += well) {
      const depth = ((i * i) % 11) / 10;
      const tone = Math.round(19 - depth * 8);
      const wg = g.createLinearGradient(0, y0, 0, y1);
      wg.addColorStop(0, `rgb(${tone - 4},${tone - 3},${tone - 2})`);
      wg.addColorStop(0.35, `rgb(${tone},${tone + 1},${tone + 3})`);
      wg.addColorStop(1, `rgb(${tone - 5},${tone - 4},${tone - 3})`);
      g.fillStyle = wg;
      g.fillRect(Math.round(x), y0, Math.round(x + well) - Math.round(x) - 1, y1 - y0);
      const next = (((i + 1) * (i + 1)) % 11) / 10;
      if (next < depth) {
        g.fillStyle = "rgba(200,208,218,0.07)";
        g.fillRect(Math.round(x + well) - 2, y0, 1, y1 - y0);
      } else {
        g.fillStyle = "rgba(0,0,0,0.55)";
        g.fillRect(Math.round(x + well) - 1, y0, 1, y1 - y0);
      }
    }
    g.fillStyle = "rgba(0,0,0,0.75)";
    g.fillRect(0, y0, w, 3);
    g.fillStyle = "rgba(220,226,232,0.06)";
    g.fillRect(0, y1 - 1, w, 1);
  }
  const fadeTop = g.createLinearGradient(0, 0, 0, u * 1.4);
  fadeTop.addColorStop(0, "#060708");
  fadeTop.addColorStop(1, "rgba(6,7,8,0)");
  g.fillStyle = fadeTop;
  g.fillRect(0, 0, w, u * 1.4);
  // the foot of the wall, where the floor begins: a little darker
  const fadeBot = g.createLinearGradient(0, h - u * 0.5, 0, h);
  fadeBot.addColorStop(0, "rgba(6,7,8,0)");
  fadeBot.addColorStop(1, "#060708");
  g.fillStyle = fadeBot;
  g.fillRect(0, h - u * 0.5, w, u * 0.5);
  // membrane band (MAT08): darker, absorbent, panel joints
  const m0 = yOf(-1.35);
  const m1 = yOf(1.35);
  g.fillStyle = "#0a0b0d";
  g.fillRect(0, m0 + 3, w, m1 - m0 - 4);
  for (let x = 0; x < w; x += u * (PX / 3)) {
    g.fillStyle = "rgba(0,0,0,0.6)";
    g.fillRect(Math.round(x), m0, 2, m1 - m0);
    g.fillStyle = "rgba(200,206,214,0.045)";
    g.fillRect(Math.round(x) + 2, m0, 1, m1 - m0);
  }
  /* the floor (H02.6.1): it meets the wall at FLOOR_Y. A dark contact line at the wall's foot,
     a cool architectural edge, then polished dark stone that recedes into the penumbra. */
  const fy = yOf(FLOOR_Y);
  const fl = g.createLinearGradient(0, fy, 0, h);
  fl.addColorStop(0, "#111317");
  fl.addColorStop(0.04, "#0b0c0f");
  fl.addColorStop(0.3, "#07080a");
  fl.addColorStop(1, "#040506");
  g.fillStyle = fl;
  g.fillRect(0, fy, w, h - fy);
  g.fillStyle = "rgba(0,0,0,0.7)";
  g.fillRect(0, fy - 3, w, 3);
  g.fillStyle = "rgba(170,180,192,0.3)";
  g.fillRect(0, fy, w, 1);
  const sh = g.createLinearGradient(0, fy, 0, fy + u * 0.35);
  sh.addColorStop(0, "rgba(150,160,172,0.07)");
  sh.addColorStop(1, "rgba(150,160,172,0)");
  g.fillStyle = sh;
  g.fillRect(0, fy + 1, w, u * 0.35);
  // the membrane joints mirrored faintly in the polished floor
  for (let x = 0; x < w; x += u * (PX / 3)) {
    const rg = g.createLinearGradient(0, fy, 0, fy + u * 0.6);
    rg.addColorStop(0, "rgba(200,206,214,0.05)");
    rg.addColorStop(1, "rgba(200,206,214,0)");
    g.fillStyle = rg;
    g.fillRect(Math.round(x) + 2, fy, 1, u * 0.6);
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
  lit: number; // how much this station is in the light (latency 0 → revelation 1)
  spin: number; // deg/s of the disc
  rot: number; // accumulated disc rotation
  glass: number;
  recoil: number; // the paper's reaction to the pull
};
type View = { pos: V3; look: V3 };
type Shot = { t: number; d: number; ease: (x: number) => number; to: View; bend: V3; from: View };

export function createMemoryScene(opts: Options) {
  const { section, stage, world, reduced, onState } = opts;
  const forceHigh = new URLSearchParams(window.location.search).get("calidad") === "alta";
  const q = (sel: string) => Array.from(stage.querySelectorAll<HTMLElement>(sel));
  const one = (sel: string) => stage.querySelector<HTMLElement>(sel);

  const jackets = Array.from({ length: ALBUMS }, (_, k) => one(`[data-jacket="${k}"]`)!);
  const discs = Array.from({ length: ALBUMS }, (_, k) => one(`[data-disc="${k}"]`)!);
  const pools = Array.from({ length: ALBUMS }, (_, k) => one(`[data-pool="${k}"]`));
  const shadowsJ = Array.from({ length: ALBUMS }, (_, k) => one(`[data-shadow="j${k}"]`));
  const shadowsD = Array.from({ length: ALBUMS }, (_, k) => one(`[data-shadow="d${k}"]`));
  const ambients = Array.from({ length: AMBIENT_COUNT }, (_, i) => one(`[data-ambient="${i}"]`));
  const panels = q("[data-panel]");
  const columns = q("[data-column]");
  const wallEl = one("[data-wall]");
  const floorGlow = one("[data-floor-glow]");
  const threads = q("[data-thread]");
  const nodes = q("[data-node]");
  const wallCanvas = stage.querySelector<HTMLCanvasElement>("canvas[data-wall-canvas]");
  const fieldEl = one("[data-field]");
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
  let held = false;
  let raf = 0;
  let last = 0;
  let master: gsap.core.Timeline | null = null;
  let quality = 0; // 0 full · 1 no ambient blur · 2 secondary elements off (never with ?calidad=alta)
  let slow = 0;
  let sampled = 0;
  let lastState = "";

  // light field: a world point the light looks at, its radius (world units) and how dark the rest is
  const glob = { rake: -1.3, rakeAmt: 0, back: 0.8, ficha: 0, head: 1, coda: 0, thread: 0, exposure: 0, fx: 0, fy: 0, fz: 0, fr: 2.4, fd: 0.9 };
  const al: AlbumState[] = Array.from({ length: ALBUMS }, () => ({ ext: 0, orient: 0, flip: 0, rest: 0, lit: 0, spin: 0, rot: 0, glass: 0, recoil: 0 }));
  const view = { pos: [0, 0, 0] as V3, look: [0, 0, 0] as V3, ready: false };
  let shots: Shot[] = [];
  let v0: View = { pos: [0, 0, 4], look: [0, 0, 0] };
  let activeRake: V3 = rakeOf(1);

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

  /* ---------- camera language ----------
     The camera is a sequence of shots. Each shot travels on a quadratic curve from wherever the
     previous shot is at its start (so shots may overlap and hand over mid-move) to its framing;
     a critically damped follow rounds the hand-overs. Eases with a little "back" give the
     anticipation before a departure and the settle at an arrival. */
  const st = (k: number) => STATIONS[k];
  function evalShot(s: Shot, t: number): View {
    const u = clamp((t - s.t) / s.d, 0, 1);
    const e = s.ease(u);
    const A0 = s.from.pos;
    const B0 = s.to.pos;
    const C0 = add(scale(add(A0, B0), 0.5), s.bend);
    const w0 = (1 - e) * (1 - e);
    const w1 = 2 * (1 - e) * e;
    const w2 = e * e;
    return {
      pos: [w0 * A0[0] + w1 * C0[0] + w2 * B0[0], w0 * A0[1] + w1 * C0[1] + w2 * B0[1], w0 * A0[2] + w1 * C0[2] + w2 * B0[2]],
      look: [lerp(s.from.look[0], s.to.look[0], e), lerp(s.from.look[1], s.to.look[1], e), lerp(s.from.look[2], s.to.look[2], e)],
    };
  }
  function camAt(t: number): View {
    let cur: Shot | null = null;
    for (const s of shots) if (s.t <= t) cur = s;
    return cur ? evalShot(cur, t) : v0;
  }
  function shot(t: number, d: number, to: View, ease = "power2.inOut", bend: V3 = [0, 0, 0]) {
    shots.push({ t, d, ease: gsap.parseEase(ease), to, bend, from: to });
  }
  function resolveShots() {
    shots.sort((a, b) => a.t - b.t);
    let prev: Shot | null = null;
    for (const s of shots) {
      s.from = prev ? evalShot(prev, s.t) : v0;
      prev = s;
    }
  }

  function compCenter(k: number): V3 {
    const s = st(k);
    return add(s.at, [(s.cover[0] + s.disc[0]) / 2, (s.cover[1] + s.disc[1]) / 2, 0.1]);
  }
  /* contemplation: the composition sits left of the text (desktop) or above it (mobile) */
  function compView(k: number): View {
    const c = compCenter(k);
    const d = dims;
    // editorial alternation: even records sit left of the text, odd records right of it
    const side = k % 2 ? 1 : -1;
    const ox = d.mobile ? 0 : (side * -d.W * 0.13) / d.S;
    const oy = d.mobile ? (d.H * 0.19) / d.S : (-d.hdr * 0.25) / d.S;
    const lean = d.mobile ? 0.08 : 0.22;
    return { pos: [c[0] + ox + side * lean, c[1] + oy - 0.14, c[2] + d.D], look: [c[0] + ox, c[1] + oy, c[2]] };
  }
  function exitDir(k: number): V3 {
    const s = st(k);
    const F = frameOf(0, 0, 0, s.jacket.rx, s.jacket.ry, s.jacket.rz);
    return [F.u[0] * s.exit[0] + F.v[0] * s.exit[1], F.u[1] * s.exit[0] + F.v[1] * s.exit[1], F.u[2] * s.exit[0] + F.v[2] * s.exit[1]];
  }
  function extView(k: number): View {
    const s = st(k);
    const e = exitDir(k);
    const look = add(s.at, [e[0] * 0.15, e[1] * 0.15 + (dims.mobile ? 0.25 : 0), e[2] * 0.15]);
    return { pos: add(s.at, s.extCam), look };
  }
  function prologueView(): View {
    return dims.mobile ? { pos: [-3.2, -0.9, 5.6], look: [5.5, 0.15, -1.2] } : { pos: [-3.6, -0.75, 4.6], look: [6.5, 0.1, -1.4] };
  }
  function finalView(): View {
    return dims.mobile ? { pos: [-7.0, -1.4, 4.5], look: [10.0, 0.2, -1.4] } : { pos: [-4.2, -1.3, 8.8], look: [8.2, 0, -1.4] };
  }
  /* where the disc is once out of its sleeve (for the light to follow it) */
  function outPoint(k: number): V3 {
    const s = st(k);
    return add(s.at, scale(exitDir(k), 0.9));
  }

  /* ---------- the film ---------- */
  function build() {
    master?.kill();
    dims = measure(stage);
    setVars();
    shots = [];
    const m = gsap.timeline({ paused: true });
    const p0 = prologueView();
    v0 = p0;
    const s0 = st(0);
    m.set(glob, { head: 1, coda: 0, thread: 0, ficha: 0, rake: -1.3, rakeAmt: 0, back: 0.85, exposure: 0, fx: s0.at[0] + 2, fy: 0, fz: -1, fr: 3.2, fd: 0.86 }, 0);
    // latency: the chamber surfaces from the dark; silhouettes and rims only
    m.to(glob, { exposure: 1, duration: 1.6, ease: "power2.out" }, 0.1);
    m.to(glob, { fx: s0.at[0], fy: s0.at[1], fz: s0.at[2], fr: 1.5, duration: 3.2, ease: "sine.inOut" }, 0.2);
    shot(0, PRO + 0.4, { pos: add(p0.pos, [1.3, 0.15, -0.7]), look: add(p0.look, [-2.6, 0, 0]) }, "sine.inOut", [0, -0.1, 0.2]);

    for (let k = 0; k < ALBUMS; k++) {
      const a = A(k);
      const s = st(k);
      const ev = extView(k);
      const cv = compView(k);
      const x = al[k];
      const ed = exitDir(k);
      const out = outPoint(k);
      const pull = s.pull;
      m.set(x, { ext: 0, orient: 0, flip: 0, rest: 0, lit: 0, spin: 0, glass: 0, recoil: 0 }, 0);

      // hand-over: the previous record settles back into the archive, its light goes down
      if (k > 0) {
        const p = al[k - 1];
        m.to(glob, { ficha: 0, duration: 0.35, ease: "power1.in" }, a - 0.45);
        m.to(p, { rest: 1, duration: 1.5, ease: "power2.inOut" }, a - 0.15);
        m.to(p, { lit: 0.2, spin: 3, duration: 1.2, ease: "power1.out" }, a - 0.1);
      } else {
        m.to(glob, { head: 0, duration: 0.7, ease: "power1.inOut" }, a + 0.1);
      }
      // latency → discovery: the light finds the sleeve first, with the camera's arrival
      m.to(glob, { fx: s.at[0], fy: s.at[1], fz: s.at[2], fr: 1.05, fd: 0.8, duration: 1.0, ease: "power2.inOut" }, a - 0.1);
      m.to(glob, { back: 0.8, duration: 0.6 }, a);
      m.to(x, { lit: 0.35, duration: 0.9, ease: "power1.inOut" }, a + 0.2);
      shot(a - 0.2, 1.05, ev, k === 0 ? "power2.inOut" : "back.inOut(0.6)", s.bend);

      // R01 · extraction: anticipation, the pull, a pause at the lip, the release
      const r1 = a + R.r01;
      m.to(x, { ext: -0.035, duration: 0.18, ease: "power1.inOut" }, r1);
      m.to(x, { ext: 0.62, duration: 0.55 * pull, ease: "power2.out" }, r1 + 0.18);
      m.to(x, { ext: 1.12, duration: 0.38 * pull, ease: "power1.inOut" }, r1 + 0.18 + 0.55 * pull + 0.06);
      m.to(x, { keyframes: [{ recoil: 1, duration: 0.22, ease: "power2.out" }, { recoil: 0, duration: 0.9, ease: "elastic.out(1, 0.45)" }] }, r1 + 0.18);
      // the light leaves the sleeve with the disc; the camera follows the disc's own direction
      m.to(glob, { fx: out[0], fy: out[1], fz: out[2], fr: 0.85, fd: 0.84, duration: 1.0, ease: "power2.inOut" }, r1 + 0.2);
      shot(r1 + 0.1, 1.15, { pos: add(ev.pos, [ed[0] * 0.3, ed[1] * (dims.mobile ? 0.75 : 0.5), dims.mobile ? 0.6 : -0.15]), look: add(ev.look, [ed[0] * 0.45, ed[1] * 0.6, ed[2] * 0.45]) }, "sine.inOut");

      // R02 · orientation: the disc turns to face the visitor; the camera arcs in to meet it
      const r2 = a + R.r02;
      const discAt = add(s.at, s.disc);
      m.to(x, { orient: 1, duration: 1.15, ease: "power3.inOut" }, r2);
      m.to(x, { spin: 15, duration: 1.0, ease: "power1.in" }, r2 + 0.3);
      m.to(glob, { fx: discAt[0], fy: discAt[1], fz: discAt[2], fr: 0.72, fd: 0.86, duration: 1.1, ease: "power2.inOut" }, r2);
      shot(r2 - 0.05, 1.2, { pos: add(discAt, [s.disc[0] * 0.5, -0.1, 1.85]), look: discAt }, "power2.inOut", [s.rake * -0.25, -0.12, 0.25]);

      // R03 · inscription: claroscuro. The key steps down, the rake crosses the disc from its side
      const r3 = a + R.r03;
      m.set(glob, { rake: -1.3 }, r3 - 0.25);
      m.to(glob, { rakeAmt: 1, duration: 0.35, ease: "power1.out" }, r3 - 0.25);
      m.to(glob, { rake: 1.3, duration: 1.45, ease: "sine.inOut" }, r3 - 0.25);
      m.to(glob, { rakeAmt: 0, duration: 0.45, ease: "power1.in" }, a + R.r04 - 0.2);
      m.to(glob, { fr: 0.6, fd: 0.9, back: 1, duration: 0.6, ease: "power1.inOut" }, r3 - 0.2);
      shot(r3 + 0.05, 1.05, { pos: add(discAt, [s.disc[0] * 0.3 + 0.1 * s.rake, -0.04, 1.5]), look: add(discAt, [0, 0.04, 0]) }, "sine.inOut");

      // R04 · revelation: the cover turns over in front of the disc, under glass; the light opens
      const r4 = a + R.r04;
      m.to(x, { flip: 1, duration: 1.15, ease: "power3.inOut" }, r4);
      m.to(x, { lit: 1, duration: 0.9, ease: "power1.inOut" }, r4 + 0.25);
      m.to(x, { glass: 1, duration: 0.45, ease: "power1.out" }, r4 + 0.85);
      m.to(x, { spin: 7, duration: 1.0, ease: "power1.out" }, r4);
      const cc = compCenter(k);
      m.to(glob, { fx: cc[0], fy: cc[1], fz: cc[2], fr: 1.5, fd: 0.66, back: 0.55, duration: 1.2, ease: "power2.inOut" }, r4);
      shot(r4 - 0.05, 1.3, cv, "power3.inOut", [0, -0.08, 0.35]);

      // recognition: year and title arrive with the cover, as the glass settles (level 1). Label,
      // catalogue and the note are for exploring: they show when the film is paused or held.
      m.to(glob, { ficha: 1, duration: 0.6, ease: "power1.out" }, r4 + 0.75);

      // R05 · contemplation: the camera all but stops (a slow dolly)
      const r5 = a + R.r05;
      const dur = (k < ALBUMS - 1 ? A(k + 1) - 0.2 : A(ALBUMS) - 0.1) - (r5 + 0.1);
      shot(r5 + 0.1, dur, { pos: add(cv.pos, [k % 2 ? -0.1 : 0.1, 0.02, -0.14]), look: cv.look }, "sine.inOut");
    }

    /* finale · one trajectory. The four records come forward again and turn together; a thread
       of light runs along the floor beneath them, 1998 → 2001, and on into the lit depth of the
       chamber, where the story continues (the present). The camera aligns with that line so the
       four compositions converge toward the same vanishing point, under one shared light. */
    const fv = finalView();
    const fa = A(ALBUMS);
    m.to(glob, { ficha: 0, duration: 0.35 }, fa - 0.45);
    for (let k = 0; k < ALBUMS; k++) {
      m.to(al[k], { rest: 0, lit: 0.85, duration: 1.4, ease: "power2.inOut" }, fa - 0.05 + k * 0.08);
      m.to(al[k], { spin: 10, duration: 1.0, ease: "power1.inOut" }, fa);
    }
    m.to(glob, { thread: 1, duration: 1.9, ease: "power1.inOut" }, fa + 0.05);
    m.to(glob, { fx: 9.2, fy: 0.05, fz: -0.9, fr: 8.2, fd: 0.5, back: 0.75, duration: 2.1, ease: "power2.inOut" }, fa);
    shot(fa - 0.15, FIN + 0.1, fv, "power2.inOut", [0, -0.25, 1.6]);
    m.to(glob, { head: 1, coda: 1, duration: 0.8 }, fa + 1.2);
    m.set({}, {}, END);
    resolveShots();
    master = m;
    m.time(time, false);
    view.ready = false;
    render(0);
  }

  let discPaint: DiscPaint | null = null;
  let paintedPx = 0;
  let painting = 0;
  const discLevel: number[] = Array.from({ length: ALBUMS }, () => -1);
  function wearLevel(k: number, l: number) {
    if (!discPaint || discLevel[k] === l) return;
    discLevel[k] = l;
    const lv = discPaint.levels[l];
    put(discs[k], "--ib", lv.base);
    put(discs[k], "--il", lv.lit);
    put(discs[k], "--ig", lv.glint);
  }
  function setVars() {
    const S = dims.S;
    stage.style.setProperty("--S", `${S}px`);
    stage.style.setProperty("--persp", `${dims.P}px`);
    const fiber = makeFiberOnce();
    q("[data-fiber]").forEach((el) => {
      if (!el.style.backgroundImage) el.style.backgroundImage = fiber;
    });
    // the disc's lacquer, painted once at the size it is seen up close (three sizes)
    const px = Math.min(1400, Math.round(S * 0.97 * dims.dpr));
    if (Math.abs(px - paintedPx) > 40) {
      paintedPx = px;
      const job = ++painting;
      void paintDisc(px).then((dp) => {
        if (job !== painting) return;
        const old = discPaint;
        discPaint = dp;
        discLevel.fill(-1);
        if (old) setTimeout(() => old.levels.forEach((l) => [l.base, l.lit, l.glint].forEach((u) => URL.revokeObjectURL(u.slice(4, -1)))), 2000);
        render(0);
      });
    }
    if (wallCanvas) paintWall(wallCanvas, S);
    if (wallEl) {
      wallEl.style.width = `${(WALL.x1 - WALL.x0) * S}px`;
      wallEl.style.height = `${(WALL.y1 - WALL.y0) * S}px`;
      wallEl.style.marginLeft = `${WALL.x0 * S}px`;
      wallEl.style.marginTop = `${WALL.y0 * S}px`;
      wallEl.style.transformOrigin = `${-WALL.x0 * S}px ${-WALL.y0 * S}px`;
    }
    PANELS.forEach((p, i) => {
      const el = panels[i];
      if (!el) return;
      el.style.width = `${p.w * S}px`;
      el.style.height = `${(p.y1 - p.y0) * S}px`;
      el.style.margin = `${(-(p.y1 - p.y0) * S) / 2}px 0 0 ${(-p.w * S) / 2}px`;
    });
    COLUMNS.forEach((c, i) => {
      const el = columns[i];
      if (!el) return;
      const h = FLOOR_Y + 3.8;
      el.style.width = `${c.w * S}px`;
      el.style.height = `${h * S}px`;
      el.style.margin = `${(-h * S) / 2}px 0 0 ${(-c.w * S) / 2}px`;
    });
    pools.forEach((el, k) => {
      if (!el) return;
      const c = compCenter(k);
      el.style.transform = `translate3d(${c[0] * S}px,${(c[1] - 0.1) * S}px,${(WALL_Z + 0.02) * S}px) scale(${(4.2 * S) / 400})`;
    });
    // the glass reaches past the cover toward the disc: one optical body holding both
    jackets.forEach((el, k) => (el.dataset.side = st(k).cover[0] < 0 ? "l" : "r"));
    discs.forEach((el, k) => (el.dataset.side = st(k).cover[0] < 0 ? "l" : "r"));
  }
  let fiberUrl = "";
  const makeFiberOnce = () => (fiberUrl ||= makeFiber());

  /* ---------- poses ---------- */
  type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number };
  function jacketPose(k: number, now: number): Pose {
    const s = st(k);
    const x = al[k];
    const idle = reduced ? 0 : Math.sin(now * 0.6 + k * 1.7) * 0.012;
    const f = smooth(clamp(x.flip, 0, 1));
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
      y: s.at[1] + s.disc[1] + (reduced ? 0 : Math.sin(now * 0.5 + k) * 0.008),
      z: s.at[2] + s.disc[2],
      rx: s.discTilt[0],
      ry: s.discTilt[1] + nearestTurn(jp.ry, s.discTilt[1]),
      rz: 0,
    };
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
  function nearestTurn(from: number, to: number) {
    return Math.round((from - to) / 360) * 360;
  }
  function jacketPoseNoFlip(k: number, now: number): Pose {
    const s = st(k);
    const x = al[k];
    const idle = reduced ? 0 : Math.sin(now * 0.6 + k * 1.7) * 0.012;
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
    const H = norm(add(KEY, V));
    const spec = Math.max(0, dot(n, H));
    const hu = dot(H, F.u) * (front ? 1 : -1);
    const hv = dot(H, F.v);
    const ra = glob.rakeAmt;
    const RK = activeRake;
    const L: V3 = norm([KEY[0] * 0.5 + RK[0] * ra * 1.7, KEY[1] * 0.5 + RK[1] * ra * 1.7, KEY[2] * 0.5 + RK[2] * ra * 1.7]);
    const lu = dot(L, F.u) * (front ? 1 : -1);
    const lv = dot(L, F.v);
    const graze = 1 - Math.abs(dot(n, L));
    const rake = ra * (1 - Math.abs(dot(n, RK)) * 0.6);
    const rim = glob.back * (0.35 + 0.65 * (1 - Math.abs(dot(n, V)))) * (0.6 + 0.4 * Math.max(0, -dot(F.n, BACK)));
    return { lam, spec, graze, ha: Math.atan2(hv, hu) / DEG, hu, hv, front, lu, lv, rake, rim, F };
  }

  /* world → screen (px from the stage centre), the same transform CSS applies */
  function project(p: V3, pos: V3, yaw: number, pitch: number): { x: number; y: number; k: number } {
    const S = dims.S;
    const P = dims.P;
    const qx = (p[0] - pos[0]) * S;
    const qy = (p[1] - pos[1]) * S;
    const qz = (p[2] - pos[2]) * S;
    const cy = Math.cos(yaw * DEG);
    const sy = Math.sin(yaw * DEG);
    const x1 = qx * cy + qz * sy;
    const z1 = -qx * sy + qz * cy;
    const cp = Math.cos(pitch * DEG);
    const sp = Math.sin(pitch * DEG);
    const y2 = qy * cp - z1 * sp;
    const z2 = qy * sp + z1 * cp + P;
    const k = P / Math.max(1, P - z2);
    return { x: x1 * k, y: y2 * k, k };
  }

  /* ---------- per frame ---------- */
  function render(dt: number) {
    const now = performance.now() / 1000;
    const d = dims;
    const S = d.S;
    const ph = phaseAt(time);
    const active = ph.album;
    activeRake = rakeOf(st(active).rake);
    const target = camAt(time);
    if (!view.ready || dt === 0 || reduced) {
      view.pos = [...target.pos];
      view.look = [...target.look];
      view.ready = true;
    } else {
      const a = 1 - Math.exp(-dt * 6);
      for (let i = 0; i < 3; i++) {
        view.pos[i] += (target.pos[i] - view.pos[i]) * a;
        view.look[i] += (target.look[i] - view.look[i]) * a;
      }
    }
    // contemplation stabilises the hand-held breath
    const calm = al.reduce((m, x) => Math.max(m, smooth(clamp(x.flip, 0, 1)) * (1 - x.rest)), 0);
    const breathe = reduced ? 0 : 1 - calm * 0.75;
    const pos: V3 = [view.pos[0] + Math.sin(now * 0.23) * 0.03 * breathe, view.pos[1] + Math.sin(now * 0.31) * 0.02 * breathe, view.pos[2]];
    const f = norm(sub(view.look, pos));
    const yaw = Math.atan2(f[0], -f[2]) / DEG;
    const pitch = Math.atan2(-f[1], Math.hypot(f[0], f[2])) / DEG;
    if (wallEl) {
      const dw = Math.max(1, (pos[2] - WALL_Z) / Math.max(0.35, -f[2]));
      const wx = pos[0] + f[0] * dw;
      const wy = pos[1] + f[1] * dw;
      const sc = d.D / dw;
      const mx = ((((wx + PX / 2) % PX) + PX) % PX) - PX / 2;
      put(wallEl, "transform", `scale(${sc.toFixed(4)}) translate(${(-mx * S).toFixed(1)}px,${(-wy * S).toFixed(1)}px)`);
    }
    put(world, "transform", `translateZ(${d.P.toFixed(1)}px) rotateX(${pitch.toFixed(3)}deg) rotateY(${yaw.toFixed(3)}deg) translate3d(${(-pos[0] * S).toFixed(1)}px,${(-pos[1] * S).toFixed(1)}px,${(-pos[2] * S).toFixed(1)}px)`);

    // the light field's centre and radius on screen (the story's light)
    const fp = project([glob.fx, glob.fy, glob.fz], pos, yaw, pitch);
    const fr = glob.fr * S * fp.k;
    const fcx = fp.x - fr * 0.12;
    const fcy = fp.y - fr * 0.1;
    if (fieldEl) {
      // lean the pool toward the key light (upper left), as a real spot would fall
      const far = Math.hypot(Math.abs(fcx) + d.W / 2, Math.abs(fcy) + d.H / 2);
      const sc = Math.max(fr / (0.11 * 256), (far / 256) * 1.04);
      put(fieldEl, "transform", `translate(${fcx.toFixed(1)}px,${fcy.toFixed(1)}px) scale(${sc.toFixed(3)})`);
      put(fieldEl, "opacity", (glob.fd * (reduced ? 0.7 : 1)).toFixed(3));
    }

    /* 2.5D planes: each one placed where the camera sees its centre, at its depth's scale.
       Depth through light (H02.6.1): each plane is grazed from the side that faces the story's
       light (membrane slats and column edges read only there, as far as the field's penumbra
       lets them); the further a plane is from the camera, the deeper its penumbra. */
    const q20 = (v: number) => (Math.round(clamp(v, 0, 1) * 20) / 20).toFixed(2);
    const plane = (el: HTMLElement | undefined, c: V3) => {
      if (!el) return;
      const pr = project(c, pos, yaw, pitch);
      const off = pr.k <= 0 || pr.k > 8 || Math.abs(pr.x) > d.W * 2;
      put(el, "visibility", off ? "hidden" : "visible");
      if (off) return;
      put(el, "transform", `translate(${pr.x.toFixed(1)}px,${pr.y.toFixed(1)}px) scale(${pr.k.toFixed(4)})`);
      put(el, "opacity", (1 - 0.6 * Number(q20((Math.hypot(c[0] - pos[0], c[2] - pos[2]) - 5) / 9))).toFixed(2));
      put(el, "data-lt", fcx < pr.x ? "l" : "r");
    };
    PANELS.forEach((p, i) => plane(panels[i], [p.x, (p.y0 + p.y1) / 2, p.z]));
    COLUMNS.forEach((c, i) => plane(columns[i], [c.x, (FLOOR_Y - 3.8) / 2, c.z]));

    // the floor (painted with the wall, its edge at the wall's foot) mirrors the story's light
    if (floorGlow && wallEl) {
      const dw = Math.max(1, (pos[2] - WALL_Z) / Math.max(0.35, -f[2]));
      const footY = (d.D / dw) * (FLOOR_Y - (pos[1] + f[1] * dw)) * S;
      // in the finale the floor's light belongs to the present, where the thread leads
      const tw = smooth(clamp(glob.thread, 0, 1));
      const g = project([lerp(glob.fx, PRESENT[0], tw), FLOOR_Y, lerp(glob.fz, PRESENT[2], tw)], pos, yaw, pitch);
      const gs = clamp(lerp(glob.fr * fp.k * 0.55, 1.6 * g.k, tw), 0.25, 2.4);
      put(floorGlow, "transform", `translate(${g.x.toFixed(1)}px,${footY.toFixed(1)}px) scale(${gs.toFixed(3)},${(gs * 1.2).toFixed(3)})`);
      put(floorGlow, "opacity", q20(Math.max((1.1 - glob.fd) * 1.6, tw) * glob.exposure));
    }

    // the thread of the finale: segments on the floor from station to station, then to the present
    if (threads.length) {
      const pts: V3[] = [...Array.from({ length: ALBUMS }, (_, k) => {
        const c = compCenter(k);
        return [c[0], FLOOR_Y, c[2] + 0.15] as V3;
      }), [PRESENT[0], FLOOR_Y, PRESENT[2]]];
      const n = pts.length - 1;
      const shown = glob.thread > 0.001;
      threads.forEach((el, i) => {
        const pr = clamp(glob.thread * n - i, 0, 1);
        if (!shown || pr <= 0 || i >= n) return put(el, "visibility", "hidden");
        const A0 = project(pts[i], pos, yaw, pitch);
        const B0 = project(pts[i + 1], pos, yaw, pitch);
        const len = Math.hypot(B0.x - A0.x, B0.y - A0.y);
        const ang = Math.atan2(B0.y - A0.y, B0.x - A0.x) / DEG;
        const th = clamp((A0.k + B0.k) / 2, 0.3, 3);
        put(el, "visibility", "visible");
        put(el, "transform", `translate(${A0.x.toFixed(1)}px,${A0.y.toFixed(1)}px) rotate(${ang.toFixed(2)}deg) scale(${((len * pr) / 100).toFixed(3)},${th.toFixed(3)})`);
      });
      nodes.forEach((el, i) => {
        const on = clamp(glob.thread * n - i + 0.25, 0, 1);
        if (!shown || on <= 0) return put(el, "visibility", "hidden");
        const P0 = project(pts[i], pos, yaw, pitch);
        put(el, "visibility", "visible");
        put(el, "transform", `translate(${P0.x.toFixed(1)}px,${P0.y.toFixed(1)}px) scale(${clamp(P0.k, 0.3, 3).toFixed(3)})`);
        put(el, "opacity", on.toFixed(2));
      });
    }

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
      // wear the painted size nearest to the size on screen (with a little hysteresis)
      if (discPaint) {
        const pr = project([dp.x, dp.y, dp.z], pos, yaw, pitch);
        const ratio = (0.97 * S * pr.k * d.dpr) / discPaint.px;
        const T = [0.75, 0.375];
        let l = discLevel[k] < 0 ? (ratio > T[0] ? 0 : ratio > T[1] ? 1 : 2) : discLevel[k];
        while (l < 2 && ratio < T[l] * 0.95) l++;
        while (l > 0 && ratio > T[l - 1] * 1.05) l--;
        wearLevel(k, l);
      }

      const near = k === active || x.lit > 0.5;
      const dim = 0.5 * x.rest + (1 - glob.exposure) * 0.6;
      // the sleeve: in latency only its rim and a low key; in the light, paper and colour
      const jl = lightAt(jp);
      const presented = clamp((x.flip - 0.85) / 0.15, 0, 1);
      const jShade = clamp((1 - jl.lam) * 0.32 + dim + (1 - x.lit) * 0.42, 0, 0.92) * (1 - presented * (1 - x.rest * 0.6));
      put(jEl, "--shade", jShade.toFixed(2));
      put(jEl, "--fib", (Math.round((0.15 + 0.55 * clamp(jl.graze, 0, 1) + jl.rake * 0.3) * 10) / 10).toFixed(1));
      put(jEl, "--glass", (x.glass * (1 - x.rest * 0.5)).toFixed(2));
      put(jEl, "--gx", `${Math.round(clamp(-Math.cos(jl.ha * DEG) * 70, -60, 60))}%`);
      put(jEl, "--rim", Math.min(1, jl.rim * (1 - presented * 0.7)).toFixed(2));
      const vu = dot(sub(view.pos, jl.F.c), jl.F.u);
      const vv = dot(sub(view.pos, jl.F.c), jl.F.v);
      const edgeOn = Math.abs(dot(jl.F.n, norm(sub(view.pos, jl.F.c)))) < 0.99;
      put(jEl, "data-ex", edgeOn ? (vu > 0 ? "r" : "l") : "");
      put(jEl, "data-ey", edgeOn ? (vv > 0 ? "b" : "t") : "");
      put(jEl, "data-glazed", x.glass > 0.01 ? "1" : "");

      // the red disc: shadow lacquer always, lit lacquer cross-faded by the light it receives
      const dl = lightAt(dp);
      const L2 = Math.hypot(dl.lu, dl.lv) || 1;
      const off = 0.0062 * S * (0.6 + 0.4 * clamp(dl.graze * 1.6, 0, 1));
      const ex = (-dl.lu / L2) * off;
      const ey = (-dl.lv / L2) * off;
      const sr = x.rot * DEG;
      const lx = ex * Math.cos(sr) + ey * Math.sin(sr);
      const ly = -ex * Math.sin(sr) + ey * Math.cos(sr);
      put(dEl, "--ex", `${lx.toFixed(2)}px`);
      put(dEl, "--ey", `${ly.toFixed(2)}px`);
      put(dEl, "--etch", clamp(0.3 + dl.graze * 0.4 + dl.rake * 0.9, 0, 1).toFixed(2));
      const litAmt = clamp((0.25 + 1.05 * dl.lam) * (0.45 + 0.55 * x.lit) + dl.rake * 0.25 - dim * 0.8, 0, 1);
      put(dEl, "--lit", litAmt.toFixed(2));
      put(dEl, "--spec", (dl.front ? clamp((0.12 + 0.88 * dl.spec ** 5) * (0.5 + 0.5 * x.lit) + dl.rake * 0.3, 0, 1) : 0).toFixed(2));
      put(dEl, "--ha", `${Math.round(dl.ha)}deg`);
      put(dEl, "--hx", `${Math.round(clamp(dl.hu * 60, -45, 45))}%`);
      put(dEl, "--hy", `${Math.round(clamp(dl.hv * 60, -45, 45))}%`);
      put(dEl, "--gloss", (dl.front ? clamp((0.25 + 0.75 * dl.spec ** 3) * (0.4 + 0.6 * x.lit), 0, 1) : 0).toFixed(2));
      put(dEl, "--shade", clamp(dim, 0, 0.85).toFixed(2));
      put(dEl, "--rim", Math.min(1, dl.rim * (1 - x.rest * 0.5)).toFixed(2));
      put(dEl, "--rk", `${(glob.rake * 100 * st(k).rake).toFixed(1)}%`);
      put(dEl, "--rka", (dl.rake * (near ? 1 : 0)).toFixed(2));
      // the cover's shadow on the disc once they share the glass (key from the upper left)
      put(dEl, "--cs", (smooth(clamp((x.flip - 0.5) / 0.5, 0, 1)) * (1 - x.rest * 0.7)).toFixed(2));
      const inside = clamp(1 - x.ext, 0, 1) * (1 - smooth(clamp(x.orient * 2, 0, 1)));
      const ea = Math.atan2(st(k).exit[1], st(k).exit[0]) / DEG;
      put(dEl, "--ma", `${ea.toFixed(1)}deg`);
      put(dEl, "--mab", `${(180 - ea).toFixed(1)}deg`);
      put(dEl, "--mx", `${((0.5 - x.ext) * S).toFixed(1)}px`);
      put(dEl, "--inside", inside.toFixed(2));
      put(dEl, "data-lit", near && dl.front ? "1" : "");
      put(dEl, "data-show", x.ext > 0.005 || x.orient > 0 ? "1" : "");
      // thickness: the slices are only worth drawing when the disc is seen at an angle
      put(dEl, "data-edge", Math.abs(dot(dl.F.n, norm(sub(view.pos, dl.F.c)))) < 0.97 && (x.ext > 0.005 || x.orient > 0) ? "1" : "");

      put(pools[k], "opacity", (x.lit * 0.9 * glob.exposure).toFixed(2));
      shadow(shadowsJ[k], jp, 1, lowQ && !near);
      shadow(shadowsD[k], dp, 0.97, (lowQ && !near) || !(x.ext > 0.3 || x.orient > 0));
    }

    // ambient archive: silhouettes in the penumbra
    const fin = smooth(clamp((time - A(ALBUMS)) / 1.6, 0, 1));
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
      put(el, "--amb", (1 - 0.8 * Math.max(fin, calm * 0.7)).toFixed(2));
      put(el, "--f", quality === 0 ? `blur(${clamp((depth - 3.2) * 0.9, 0, 4).toFixed(1)}px)` : "none");
      put(el, "--shade", clamp(0.6 + calm * 0.3 + (1 - glob.exposure) * 0.4, 0, 0.95).toFixed(2));
    });

    put(stage, "--exposure", glob.exposure.toFixed(2));
    put(fichaEl, "--fp", glob.ficha.toFixed(3));
    put(fichaEl, "visibility", glob.ficha > 0.01 ? "visible" : "hidden");
    put(headEl, "--head", glob.head.toFixed(2));
    put(headEl, "--coda", glob.coda.toFixed(2));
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
    const h = FLOOR_Y - p.y;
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
      if (time >= END) playing = false;
    }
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
    select(album: number) {
      const k = (album + ALBUMS) % ALBUMS;
      started = true;
      const continuing = playing && !reduced;
      cut(() => {
        if (continuing) {
          seek(A(k) + R.r04 + 0.1);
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
      end: END,
    };
  }
  return api;
}
export type MemoryScene = ReturnType<typeof createMemoryScene>;
