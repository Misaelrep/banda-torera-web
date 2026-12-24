/*
 * H02.2 · El archivo vivo — escena cinematográfica.
 *
 * CSS 3D (perspectiva + preserve-3d) para la materia y GSAP/ScrollTrigger
 * (ya presente en el proyecto) para la dramaturgia. Sin WebGL: las portadas
 * son planos fotográficos que deben llegar intactas al frente, y el DOM las
 * conserva accesibles, nítidas y sin re-muestreo.
 *
 * Secuencia (unidades de timeline 0–100, ligadas al desplazamiento):
 *   S01  0–10  Archivo latente      colección en fila, cámara oblicua
 *   S02 10–42  Descomposición       separación escalonada en X/Y/Z, trayectorias curvas propias
 *   S03 42–62  Aproximación         la cámara viaja hacia el disco protagonista
 *   S04 62–76  Alineación           el disco se pone de frente; luz museográfica
 *   S05 76–90  Revelación           la portada original se ilumina; después, la ficha
 *   S06 90–100 Continuidad          índice activo; recomposición orbital entre discos
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type Kind = "cover" | "disc" | "sleeve";
export type SceneObject = { id: string; kind: Kind; album?: number };

/* Latent order = how the records rest in the archive, left to right. */
export const SCENE_OBJECTS: SceneObject[] = [
  { id: "d0", kind: "disc" },
  { id: "c0", kind: "cover", album: 0 },
  { id: "d1", kind: "disc" },
  { id: "s0", kind: "sleeve" },
  { id: "c1", kind: "cover", album: 1 },
  { id: "d2", kind: "disc" },
  { id: "d3", kind: "disc" },
  { id: "c2", kind: "cover", album: 2 },
  { id: "s1", kind: "sleeve" },
  { id: "d4", kind: "disc" },
  { id: "c3", kind: "cover", album: 3 },
  { id: "d5", kind: "disc" },
  { id: "s2", kind: "sleeve" },
  { id: "d6", kind: "disc" },
];

export const STAGES = ["s01", "s02", "s03", "s04", "s05", "s06"] as const;
export type StageId = (typeof STAGES)[number];
const STAGE_STARTS = [10, 42, 62, 76, 90];
export function stageAt(time: number): StageId {
  let i = 0;
  while (i < STAGE_STARTS.length && time >= STAGE_STARTS[i] - 0.001) i++;
  return STAGES[i];
}

/* ---------- deterministic variation: same composition on every visit ---------- */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(1998);
const between = (a: number, b: number) => a + (b - a) * rnd();

/* Where each historic sleeve drifts during S02 (x·W, y·H, z·S, rotationY). */
const COVER_SCATTER: [number, number, number, number][] = [
  [-0.5, 0.04, -0.35, 38],
  [0.62, -0.26, -1.9, -34],
  [-0.12, 0.28, -2.7, 26],
  [0.4, 0.2, -0.9, -42],
];
/* C06: positions on the orbit, slot 0 is the focal front position. */
const COVER_SLOTS = [0, 122, 180, -122];
/* Non-cover objects keep their own ring (angle, radius, height). */
const RING: [number, number, number][] = [
  [50, 1.55, 0.34],
  [74, 1.25, -0.42],
  [104, 1.6, 0.4],
  [148, 1.35, -0.3],
  [166, 1.75, 0.12],
  [206, 1.45, -0.36],
  [238, 1.3, 0.38],
  [262, 1.7, -0.1],
  [292, 1.4, 0.42],
  [316, 1.6, -0.4],
];
const EASES = ["power2.inOut", "sine.inOut", "power3.out", "power1.inOut", "circ.inOut", "expo.out"];

type ObjParams = {
  latent: { dz: number; ry: number; rz: number };
  scatter: { x: number; y: number; z: number; rx: number; ry: number; rz: number };
  arc: { lift: number; swing: number; turn: number; deep: number };
  start: number;
  dur: number;
  split: number;
  easeIn: string;
  easeOut: string;
  ring: { theta: number; r: number; y: number; speed: number; rz: number };
  drift: { z: number; ry: number; y: number };
};

let ringCursor = 0;
const PARAMS: ObjParams[] = SCENE_OBJECTS.map((o) => {
  const cover = o.kind === "cover" ? COVER_SCATTER[o.album!] : null;
  const ring = o.kind === "cover" ? [0, 1, 0] : RING[ringCursor++ % RING.length];
  return {
    latent: { dz: between(-0.07, 0.07), ry: 83 + between(-5, 5), rz: between(-3.5, 3.5) },
    scatter: cover
      ? { x: cover[0], y: cover[1], z: cover[2], rx: between(-6, 6), ry: cover[3], rz: between(-4, 4) }
      : {
          x: between(-0.95, 0.95),
          y: between(-0.34, 0.34),
          z: between(-3.4, -0.4),
          rx: between(-18, 18),
          ry: between(-58, 58),
          rz: between(-14, 14),
        },
    arc: { lift: between(-0.55, 0.55), swing: between(-0.4, 0.4), turn: between(-45, 45), deep: between(-0.5, 0.35) },
    start: between(0, 0.75),
    dur: between(8.5, 13.5),
    split: between(0.38, 0.55),
    easeIn: EASES[Math.floor(rnd() * 3)],
    easeOut: EASES[2 + Math.floor(rnd() * 4)],
    ring: { theta: ring[0], r: ring[1], y: ring[2], speed: between(0.32, 0.58), rz: between(-9, 9) },
    drift: { z: between(-0.35, -0.12), ry: between(-12, 12), y: between(-0.06, 0.06) },
  };
});
/* Progressive separation: a fixed, non-linear order so no two objects start together. */
const ORDER = (() => {
  const ids = SCENE_OBJECTS.map((_, i) => i);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const rank: number[] = [];
  ids.forEach((objIndex, k) => (rank[objIndex] = k));
  return rank;
})();

/* ---------- geometry ---------- */
export type Dims = { W: number; H: number; S: number; mobile: boolean; hdr: number; shiftX: number; shiftY: number };

export function measure(stage: HTMLElement): Dims {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  const mobile = W <= 760;
  const hdr = parseFloat(getComputedStyle(stage).getPropertyValue("--hdr")) || 0;
  const S = mobile ? Math.min(W * 0.62, H * 0.34) : Math.min((H - hdr) * 0.46, W * 0.27);
  /* Camera offset so the focal sleeve sits left of the record card (desktop) or above it (mobile). */
  const shiftX = mobile ? 0 : W * 0.19;
  const shiftY = mobile ? H * 0.11 : -hdr / 2;
  return { W, H, S, mobile, hdr, shiftX, shiftY };
}

type Pose = {
  x: number;
  y: number;
  z: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  scale: number;
  "--shade": number;
};
type Cam = { px: number; py: number; pz: number; rx: number; ry: number; d: number };

const scaleOf = (o: SceneObject) => (o.kind === "disc" ? 0.9 : o.kind === "sleeve" ? 0.97 : 1);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const wrap180 = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

function latentPose(i: number, d: Dims): Pose {
  const o = SCENE_OBJECTS[i];
  const p = PARAMS[i].latent;
  const gap = d.S * (d.mobile ? 0.17 : 0.19);
  const s = scaleOf(o);
  return {
    x: (i - (SCENE_OBJECTS.length - 1) / 2) * gap,
    y: (d.S - d.S * s) / 2,
    z: p.dz * d.S,
    rotationX: 0,
    rotationY: p.ry,
    rotationZ: p.rz,
    scale: s,
    "--shade": o.kind === "cover" ? 0.62 : 0.3,
  };
}

function scatterPose(i: number, d: Dims): Pose {
  const o = SCENE_OBJECTS[i];
  const p = PARAMS[i].scatter;
  const spreadX = d.mobile ? d.W * 0.6 : d.W * 0.5;
  return {
    x: p.x * spreadX,
    y: p.y * d.H * (o.kind === "cover" ? 1 : 0.9) * (d.mobile ? 0.85 : 1),
    z: p.z * d.S,
    rotationX: p.rx,
    rotationY: p.ry,
    rotationZ: p.rz,
    scale: scaleOf(o),
    "--shade": clamp(0.12 + -p.z * 0.14, 0.1, 0.6),
  };
}

/* C06: a tilted ellipse around the focal sleeve; θ = 0 is the front, unaltered pose. */
export function orbitPose(theta: number, r: number, y0: number, o: SceneObject, d: Dims, rz = 0): Pose {
  const t = (theta * Math.PI) / 180;
  const cover = o.kind === "cover";
  const Rx = d.S * (cover ? (d.mobile ? 1.35 : 1.9) : d.mobile ? 1.15 : 1.5);
  const Rz = d.S * 1.5;
  const Ry = d.S * (d.mobile ? 0.7 : 0.55);
  const back = (1 - Math.cos(t)) / 2;
  return {
    x: Rx * r * Math.sin(t),
    y: -Ry * back + y0 * d.S,
    z: -Rz * r * (1 - Math.cos(t)) - (cover ? 0 : (r - 0.35) * d.S),
    rotationX: 0,
    rotationY: -wrap180(theta) * 0.42,
    rotationZ: cover ? 0 : rz,
    scale: scaleOf(o),
    "--shade": cover
      ? clamp(0.5 * back + 0.08 * Math.abs(Math.sin(t)), 0, 0.6)
      : clamp(0.2 + 0.4 * back + 0.16 * (r - 1), 0.1, 0.7),
  };
}

function finalPose(i: number, protagonist: number, ringOffset: number, d: Dims): Pose {
  const o = SCENE_OBJECTS[i];
  const p = PARAMS[i];
  if (o.kind === "cover") return orbitPose(slotAngle(o.album!, protagonist), 1, 0, o, d);
  return orbitPose(p.ring.theta + ringOffset * p.ring.speed, p.ring.r, p.ring.y, o, d, p.ring.rz);
}
const slotAngle = (album: number, protagonist: number) => COVER_SLOTS[(album - protagonist + 4) % 4];

function cams(d: Dims, protagonist: number) {
  const cs = scatterPose(SCENE_OBJECTS.findIndex((o) => o.album === protagonist), d);
  const latent: Cam = { px: 0, py: d.S * 0.04 + (d.mobile ? d.shiftY * 0.4 : d.shiftY), pz: 0, rx: -12, ry: -30, d: d.S * (d.mobile ? 1.25 : 1.45) };
  // frame the dispersed field on its own centroid
  const field = SCENE_OBJECTS.map((_, i) => scatterPose(i, d));
  const cx = field.reduce((a, p) => a + p.x, 0) / field.length;
  const scatter: Cam = { px: cx, py: d.mobile ? d.shiftY * 0.3 : d.shiftY, pz: -1.6 * d.S, rx: -5, ry: -12, d: d.S * (d.mobile ? 2.3 : 1.9) };
  const approach: Cam = { px: cs.x * 0.94, py: cs.y * 0.94, pz: cs.z, rx: -2.5, ry: -8, d: d.S * 0.05 };
  const final: Cam = { px: d.shiftX, py: d.shiftY, pz: 0, rx: 0, ry: 0, d: 0 };
  return { latent, scatter, approach, final };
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
  const coverIndex = (album: number) => SCENE_OBJECTS.findIndex((o) => o.album === album);
  const q = (sel: string) => Array.from(stage.querySelectorAll<HTMLElement>(sel));
  const late = q("[data-late]");
  const early = q("[data-early]");
  const intro = q("[data-intro]");

  let dims = measure(stage);
  let protagonist = 0;
  let ringOffset = 0;
  let tl: gsap.core.Timeline | null = null;
  let st: ScrollTrigger | null = null;
  let smooth: gsap.core.Tween | null = null;
  let busy = false;
  let lastStage: StageId | null = null;
  const cam: Cam = { px: 0, py: 0, pz: 0, rx: 0, ry: 0, d: 0 };

  function applyCam() {
    world.style.transform =
      `translate3d(0,0,${-cam.d}px) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) ` +
      `translate3d(${-cam.px}px,${-cam.py}px,${-cam.pz}px)`;
  }
  function report(s: StageId) {
    if (s === lastStage) return;
    lastStage = s;
    section.dataset.stage = s;
    opts.onStage(s);
  }
  function setVars() {
    stage.style.setProperty("--S", `${dims.S}px`);
    stage.style.setProperty("--prot-x", `${-dims.shiftX}px`);
    stage.style.setProperty("--prot-y", `${-dims.shiftY}px`);
    stage.style.setProperty("--persp", `${Math.max(950, dims.S * 2.7)}px`);
  }
  const echoOf = (album: number) => els[coverIndex(album)].querySelector<HTMLElement>("[data-echo]")!;
  const fichaHidden = () => ({
    autoAlpha: 0,
    y: 14,
    clipPath: dims.mobile ? "inset(0% 0% 100% 0%)" : "inset(0% 100% 0% 0%)",
  });
  const fichaShown = { autoAlpha: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" };

  function killScroll() {
    smooth?.kill();
    smooth = null;
    st?.kill(false);
    st = null;
    tl?.kill();
    tl = null;
  }

  /* Static end state: reduced motion and the base for recomposition. */
  function setFinal() {
    els.forEach((el, i) => {
      gsap.set(el, { ...finalPose(i, protagonist, ringOffset, dims), "--glass": SCENE_OBJECTS[i].album === protagonist ? 1 : 0 });
    });
    Object.assign(cam, cams(dims, protagonist).final);
    applyCam();
    gsap.set(stage, { "--spot": 1, "--veil": 0.32 });
    gsap.set(ficha, fichaShown);
    gsap.set(late, { autoAlpha: 1 });
    gsap.set(early, { autoAlpha: 0 });
    gsap.set(intro, { autoAlpha: 0 });
    report("s06");
  }

  function buildScroll() {
    killScroll();
    const d = dims;
    const c = cams(d, protagonist);
    const t = gsap.timeline({
      paused: true,
      defaults: { ease: "none" },
      onUpdate: () => {
        applyCam();
        report(stageAt(t.time()));
      },
    });
    const ir = { immediateRender: false };

    // camera
    t.fromTo(cam, { ...c.latent }, { ...c.scatter, duration: 32, ease: "sine.inOut" }, 10);
    t.fromTo(cam, { ...c.scatter }, { ...c.approach, duration: 20, ease: "power2.inOut", ...ir }, 42);
    t.fromTo(cam, { ...c.approach }, { ...c.final, duration: 15, ease: "power3.inOut", ...ir }, 62);

    // light: claroscuro first, museum light on the protagonist from S04
    t.fromTo(stage, { "--veil": 0.5, "--spot": 0 }, { "--veil": 0.18, duration: 24, ease: "sine.out" }, 6);
    t.fromTo(stage, { "--veil": 0.18 }, { "--veil": 0.4, duration: 16, ease: "sine.inOut", ...ir }, 60);
    t.fromTo(stage, { "--spot": 0 }, { "--spot": 1, duration: 16, ease: "power1.inOut", ...ir }, 64);

    let alignRank = 0;
    const P = scatterPose(coverIndex(protagonist), d);
    els.forEach((el, i) => {
      const o = SCENE_OBJECTS[i];
      const p = PARAMS[i];
      const L = latentPose(i, d);
      const X = scatterPose(i, d);
      const F = finalPose(i, protagonist, ringOffset, d);
      const start = 10 + ORDER[i] * 1.5 + p.start;
      const dur = p.dur;
      // S02: each object leaves the archive on its own curved path (mid-point off the straight line)
      const mid: Pose = {
        x: (L.x + X.x) / 2 + p.arc.swing * d.S,
        y: (L.y + X.y) / 2 + p.arc.lift * d.S,
        z: (L.z + X.z) / 2 + p.arc.deep * d.S,
        rotationX: (L.rotationX + X.rotationX) / 2 + p.arc.turn * 0.3,
        rotationY: (L.rotationY + X.rotationY) / 2 + p.arc.turn,
        rotationZ: (L.rotationZ + X.rotationZ) / 2,
        scale: X.scale,
        "--shade": (L["--shade"] + X["--shade"]) / 2,
      };
      t.fromTo(el, { ...L, "--glass": 0 }, { ...mid, duration: dur * p.split, ease: p.easeIn }, start);
      t.fromTo(el, { ...mid }, { ...X, duration: dur * (1 - p.split), ease: p.easeOut, ...ir }, start + dur * p.split);
      const settled = start + dur;

      if (o.album === protagonist) {
        // S03: as the camera approaches, the chosen sleeve begins to turn toward it
        const turned: Pose = { ...X, rotationY: X.rotationY * 0.45, rotationX: X.rotationX * 0.3, rotationZ: X.rotationZ * 0.3, "--shade": 0.3 };
        t.fromTo(el, { ...X }, { ...turned, duration: 62 - Math.max(settled, 46), ease: "sine.inOut", ...ir }, Math.max(settled, 46));
        // S04: frontal alignment, still in half-light
        t.fromTo(el, { ...turned }, { ...F, "--shade": 0.3, duration: 14, ease: "power3.inOut", ...ir }, 62);
        // S05: the original cover is revealed by the light, then its glass and residual trace (F02)
        t.fromTo(el, { "--shade": 0.3 }, { "--shade": 0, duration: 6, ease: "power1.inOut", ...ir }, 77);
        t.fromTo(el, { "--glass": 0 }, { "--glass": 1, duration: 5, ease: "power1.out", ...ir }, 79);
        const echo = echoOf(protagonist);
        t.fromTo(echo, { opacity: 0, scale: 1 }, { opacity: 0.8, duration: 1, ...ir }, 83);
        t.fromTo(echo, { opacity: 0.8, scale: 1 }, { opacity: 0, scale: 1.13, duration: 6, ease: "power2.out", ...ir }, 84);
      } else {
        // S03: depth drift = parallax while the camera travels
        const driftStart = Math.max(settled, 42);
        const D: Pose = {
          ...X,
          z: X.z + p.drift.z * d.S,
          y: X.y + p.drift.y * d.S,
          rotationY: X.rotationY + p.drift.ry,
          "--shade": clamp(X["--shade"] + 0.06, 0, 0.66),
        };
        // objects in the camera's line of sight part aside as it approaches
        if (D.z > P.z - 0.5 * d.S && Math.abs(D.x - P.x) < 1.15 * d.S && Math.abs(D.y - P.y) < 1.05 * d.S) {
          D.x = P.x + Math.sign(D.x - P.x || 1) * 1.35 * d.S;
          D.z = Math.min(D.z, P.z - 0.6 * d.S);
        }
        t.fromTo(el, { ...X }, { ...D, duration: 61 - driftStart, ease: "sine.inOut", ...ir }, driftStart);
        // S04: the rest of the archive recomposes around the protagonist (C06), one by one
        t.fromTo(el, { ...D }, { ...F, duration: 13, ease: "power2.inOut", ...ir }, 61 + alignRank++ * 0.6);
      }
    });

    // UI rhythm: scroll hint leaves, intro line leaves before the approach, the record card arrives last
    t.fromTo(early, { autoAlpha: 1 }, { autoAlpha: 0, duration: 5 }, 7);
    t.fromTo(intro, { autoAlpha: 1 }, { autoAlpha: 0, duration: 5 }, 38);
    // CSS keeps the card hidden until first render; no immediate render, so focus is never dropped
    t.fromTo(ficha, fichaHidden(), { ...fichaShown, duration: 5, ease: "power2.out", ...ir }, 85);
    t.fromTo(late, { autoAlpha: 0 }, { autoAlpha: 1, duration: 4 }, 90);
    t.set({}, {}, 100);

    tl = t;
    // Scroll drives the timeline through a short smoothing tween we own, so a rebuild
    // never resets the scene to its first frame.
    st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        smooth?.kill();
        smooth = gsap.to(t, { progress: self.progress, duration: 0.6, ease: "power3.out" });
      },
      onRefresh: (self) => {
        smooth?.kill();
        t.progress(self.progress);
      },
    });
    const span = st.end - st.start;
    t.progress(span > 0 ? clamp((window.scrollY - st.start) / span, 0, 1) : 0);
    applyCam();
    report(stageAt(t.time()));
  }

  function build() {
    dims = measure(stage);
    setVars();
    if (opts.reduced) {
      killScroll();
      setFinal();
    } else {
      buildScroll();
    }
    stage.dataset.ready = "true";
  }

  /* Skip: land directly on the stable composition (S06) for the given record. */
  function jumpToEnd(album: number) {
    if (opts.reduced) {
      instantSwap(album);
      return;
    }
    if (album !== protagonist) {
      protagonist = album;
      opts.onSwap(album);
      buildScroll();
    }
    if (!st || !tl) return;
    window.scrollTo({ top: st.end, behavior: "instant" as ScrollBehavior });
    ScrollTrigger.update();
    smooth?.kill();
    tl.progress(1);
  }

  function instantSwap(album: number) {
    protagonist = album;
    opts.onSwap(album);
    setFinal();
  }

  /* S06 · F09/TR02: the same objects travel along the orbit; nothing is cloned or replayed. */
  let pending: number | null = null;
  function recompose(album: number) {
    if (busy) {
      pending = album; // the latest request wins once the orbit settles
      return;
    }
    if (album === protagonist) return;
    if (opts.reduced) {
      instantSwap(album);
      return;
    }
    busy = true;
    section.dataset.busy = "true";
    pending = null;
    killScroll();
    const from = protagonist;
    let steps = (album - from + 4) % 4;
    if (steps === 3) steps = -1;
    const dir = steps > 0 ? -1 : 1;
    const r = gsap.timeline({
      onComplete: () => {
        busy = false;
        delete section.dataset.busy;
        protagonist = album;
        buildScroll();
        if (pending !== null && pending !== album) recompose(pending);
        pending = null;
      },
    });
    // opacity only: the card keeps keyboard focus while the archive turns
    r.to(ficha, { opacity: 0, y: 8, duration: 0.2, ease: "power1.in" }, 0);
    r.call(() => opts.onSwap(album), [], 0.22);

    const order = [from, album, ...[0, 1, 2, 3].filter((a) => a !== from && a !== album)];
    order.forEach((a, k) => {
      const i = coverIndex(a);
      const el = els[i];
      const o = SCENE_OBJECTS[i];
      const fromTheta = slotAngle(a, from);
      let target = slotAngle(a, album);
      // every sleeve travels the same way round the orbit (C06), never across it
      if (dir < 0) while (target > fromTheta - 0.01) target -= 360;
      else while (target < fromTheta + 0.01) target += 360;
      const proxy = { theta: fromTheta };
      r.to(
        proxy,
        {
          theta: target,
          duration: 0.86 + k * 0.04,
          ease: k === 1 ? "power3.inOut" : "power2.inOut",
          onUpdate: () => gsap.set(el, orbitPose(proxy.theta, 1, 0, o, dims)),
        },
        0.03 + k * 0.06,
      );
    });
    // the rest of the archive turns with the orbit, each ring at its own speed
    const ring = { off: ringOffset };
    const delta = dir * 55 * Math.abs(steps);
    r.to(
      ring,
      {
        off: ringOffset + delta,
        duration: 1.05,
        ease: "sine.inOut",
        onUpdate: () => {
          els.forEach((el, i) => {
            const o = SCENE_OBJECTS[i];
            if (o.kind === "cover") return;
            const p = PARAMS[i];
            gsap.set(el, orbitPose(p.ring.theta + ring.off * p.ring.speed, p.ring.r, p.ring.y, o, dims, p.ring.rz));
          });
        },
        onComplete: () => {
          ringOffset = ring.off;
        },
      },
      0.02,
    );
    r.to(els[coverIndex(from)], { "--glass": 0, duration: 0.25 }, 0);
    r.to(els[coverIndex(album)], { "--glass": 1, duration: 0.35 }, 0.8);
    // F02 trace runs on its own clock so it never delays the next choice
    r.call(() => {
      gsap.fromTo(echoOf(album), { opacity: 0.8, scale: 1 }, { opacity: 0, scale: 1.13, duration: 0.86, ease: "power2.out" });
    }, [], 0.95);
    r.fromTo(
      ficha,
      { opacity: 0, y: 8, clipPath: fichaHidden().clipPath },
      { ...fichaShown, duration: 0.38, ease: "power2.out" },
      0.98,
    );
  }

  function setProtagonist(album: number) {
    protagonist = album;
  }

  function destroy() {
    killScroll();
    gsap.killTweensOf([cam, ficha, stage, ...els]);
  }

  return {
    build,
    jumpToEnd,
    recompose,
    setProtagonist,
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
