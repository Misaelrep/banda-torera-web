// H01 · La materia del sonido — anamorphic geometry (renderer-agnostic).
//
// The word TORERA is drawn as an original angular outline in "word units"
// (cap height 1). The final camera F sits at (0, CAM_H, CAM_D) looking down
// -z with no pitch, so every image column is a vertical plane through F.
// Each letter is cut into vertical strips; every strip is back-projected onto
// its own enamel lamina standing at a different depth and angle. Seen from F
// the strips tile the word exactly; from anywhere else they scatter.

export type V2 = [number, number];
export type V3 = [number, number, number];
export type Ring = V2[];

/** World height of one word unit on the reference plane z = 0. */
export const L = 3;
/** World height of the letters' baseline on the reference plane. */
export const YB = 0.55;
/** Final (calibrated) camera. */
export const CAM_H = YB + L / 2;
export const CAM_D = 15;
export const FINAL_POS: V3 = [0, CAM_H, CAM_D];

const S = 0.115; // vertical stroke
const HB = 0.1; // horizontal stroke

type Glyph = { w: number; rings: Ring[]; cuts: number[] };

function glyphT(): Glyph {
  const w = 0.42, c = w / 2, b = 1 - 0.11;
  return {
    w,
    rings: [[[0, 1], [w, 1], [w, b], [c + S / 2, b], [c + S / 2, 0], [c - S / 2, 0], [c - S / 2, b], [0, b]]],
    cuts: [0, 0.34, 0.62, 1],
  };
}
function glyphO(): Glyph {
  const w = 0.42, k = 0.11, ki = 0.05;
  return {
    w,
    rings: [
      [[k, 0], [w - k, 0], [w, k], [w, 1 - k], [w - k, 1], [k, 1], [0, 1 - k], [0, k]],
      [[S + ki, HB], [S, HB + ki], [S, 1 - HB - ki], [S + ki, 1 - HB], [w - S - ki, 1 - HB], [w - S, 1 - HB - ki], [w - S, HB + ki], [w - S - ki, HB]],
    ],
    cuts: [0, 0.27, 0.58, 1],
  };
}
function glyphR(cuts: number[]): Glyph {
  const w = 0.42, k = 0.09, ki = 0.045, y = 0.44, top = 1 - HB, bot = y + HB;
  return {
    w,
    rings: [
      [[0, 0], [S, 0], [S, y], [S + 0.06, y], [w - 0.13, 0], [w, 0], [S + 0.19, y], [w - k, y], [w, y + k], [w, 1 - k], [w - k, 1], [0, 1]],
      [[S, bot], [S, top], [w - S - ki, top], [w - S, top - ki], [w - S, bot + ki], [w - S - ki, bot]],
    ],
    cuts,
  };
}
function glyphE(): Glyph {
  const w = 0.37;
  return {
    w,
    rings: [[[0, 0], [w, 0], [w, HB], [S, HB], [S, 0.45], [w - 0.05, 0.45], [w - 0.05, 0.55], [S, 0.55], [S, 1 - HB], [w, 1 - HB], [w, 1], [0, 1]]],
    cuts: [0, 0.38, 1],
  };
}
function glyphA(): Glyph {
  const w = 0.46, t = 0.125, st = 0.12, c0 = 0.27, c1 = 0.37;
  const xl = (y: number) => st + t * y;
  const xr = (y: number) => w - st - t * y;
  const apex = (w - 2 * st) / (2 * t);
  return {
    w,
    rings: [
      [[0, 0], [st, 0], [xl(c0), c0], [xr(c0), c0], [w - st, 0], [w, 0], [w - t, 1], [t, 1]],
      [[xl(c1), c1], [w / 2, apex], [xr(c1), c1]],
    ],
    cuts: [0, 0.36, 0.64, 1],
  };
}

const GAP = 0.06;
const GLYPHS: Glyph[] = [glyphT(), glyphO(), glyphR([0, 0.3, 0.55, 1]), glyphE(), glyphR([0, 0.45, 0.72, 1]), glyphA()];
export const WORD_W = GLYPHS.reduce((a, g) => a + g.w, 0) + GAP * (GLYPHS.length - 1);

/** Letters laid out in word units, centred on x = 0, baseline y = 0. */
export const LETTERS: { x0: number; x1: number; rings: Ring[] }[] = (() => {
  let x = -WORD_W / 2;
  return GLYPHS.map((g) => {
    const out = { x0: x, x1: x + g.w, rings: g.rings.map((r) => r.map(([a, b]) => [a + x, b] as V2)) };
    x += g.w + GAP;
    return out;
  });
})();

/** Word unit → tangent space of the final camera (x/depth, y/depth). */
export const wordToTan = (x: number, y: number): V2 => [(x * L) / CAM_D, (YB + y * L - CAM_H) / CAM_D];

/** Strips in word units, left to right. */
const STRIPS: [number, number][] = LETTERS.flatMap((l, i) => {
  const c = GLYPHS[i].cuts;
  return c.slice(1).map((v, j) => [l.x0 + c[j] * GLYPHS[i].w, l.x0 + v * GLYPHS[i].w] as [number, number]);
});

// Depth (z where the strip's centre column is cut) and yaw of each lamina.
// Neighbours alternate near / far and turn in opposite senses so that any
// viewpoint but the calibrated one breaks the word apart.
const DEPTH = [0.9, -1.7, 1.9, -0.6, 2.1, -2.2, 0.3, -1.2, 1.5, -2.0, 0.6, 1.9, -0.9, -2.4, 1.1, -0.2, 1.6];
const YAW = [18, -26, 8, -34, 22, -12, 30, -20, 4, 28, -30, 14, -8, 24, -24, 34, -16];
const TOP = [0.16, 0.34, 0.12, 0.4, 0.22, 0.5, 0.3, 0.2, 0.44, 0.27, 0.36, 0.18, 0.31, 0.46, 0.14, 0.26, 0.1];

export type Lamina = {
  /** front face: bottom-left, bottom-right, top-right, top-left (world). */
  quad: [V3, V3, V3, V3];
  /** outward normal of the front face. */
  n: V3;
  /** pivot: centre of the foot. */
  pivot: V3;
  /** true when the face carries a fragment of the word. */
  word: boolean;
  /** strip in word units (word laminae). */
  strip?: [number, number];
  /** plate thickness. */
  thick: number;
  /** thickness direction: "ray" = along the calibrated view ray, "normal" = slab. */
  extrude: "ray" | "normal";
};

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Intersect the calibrated ray through tangent (tx, ty) with plane (q, n). */
function hit(tx: number, ty: number, q: V3, n: V3): V3 {
  const d: V3 = [tx, ty, -1];
  const s = dot(n, sub(q, FINAL_POS)) / dot(n, d);
  return [FINAL_POS[0] + s * d[0], FINAL_POS[1] + s * d[1], FINAL_POS[2] + s * d[2]];
}

function wordLaminae(): Lamina[] {
  return STRIPS.map(([a, b], i) => {
    const yaw = (YAW[i] * Math.PI) / 180;
    const n: V3 = [Math.sin(yaw), 0, Math.cos(yaw)];
    const xc = (a + b) / 2;
    const z = DEPTH[i];
    const [tc] = wordToTan(xc, 0);
    const q: V3 = [tc * (CAM_D - z), 0, z];
    const [ta] = wordToTan(a, 0);
    const [tb] = wordToTan(b, 0);
    const [, tt] = wordToTan(0, 1 + TOP[i] / L * 1);
    // Feet: column lines meet the floor (y = 0).
    const foot = (tx: number): V3 => {
      const p = hit(tx, 0, q, n);
      return [p[0], 0, p[2]];
    };
    const bl = foot(ta), br = foot(tb);
    const tr = hit(tb, tt, q, n), tl = hit(ta, tt, q, n);
    return {
      quad: [bl, br, tr, tl],
      n,
      pivot: [(bl[0] + br[0]) / 2, 0, (bl[2] + br[2]) / 2],
      word: true,
      strip: [a, b],
      thick: 0.075,
      extrude: "ray",
    };
  });
}

/** Enamel fins behind and beside the word: the red sculpture itself. */
function finLaminae(): Lamina[] {
  const out: Lamina[] = [];
  const N = 24;
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N * 2 - 1; // -1..1
    const side = Math.abs(u);
    const x = u * 7.6;
    // Arc: far at the centre, closer at the wings, always behind the word.
    const z = -3.3 - 1.6 * (1 - side * side) + (side > 0.66 ? (side - 0.66) * 6.2 : 0);
    const h = 3.9 + 1.5 * (1 - side * side) + ((i * 37) % 7) * 0.09 - (side > 0.8 ? 0.9 : 0);
    const w = 0.62 + ((i * 53) % 5) * 0.05;
    const face = Math.atan2(-x, CAM_D - z); // face the calibrated camera
    const yaw = face + (i % 2 ? 0.24 : -0.2) + u * 0.35;
    const n: V3 = [Math.sin(yaw), 0, Math.cos(yaw)];
    const t: V3 = [Math.cos(yaw), 0, -Math.sin(yaw)];
    const hw = w / 2;
    const bl: V3 = [x - t[0] * hw, 0, z - t[2] * hw];
    const br: V3 = [x + t[0] * hw, 0, z + t[2] * hw];
    const slope = (i % 3) - 1; // angular crowns
    out.push({
      quad: [bl, br, [br[0], h + slope * 0.12, br[2]], [bl[0], h - slope * 0.12, bl[2]]],
      n,
      pivot: [x, 0, z],
      word: false,
      thick: 0.07,
      extrude: "normal",
    });
  }
  return out;
}

export const WORD_LAMINAE = wordLaminae();
export const FIN_LAMINAE = finLaminae();
export const LAMINAE = [...WORD_LAMINAE, ...FIN_LAMINAE];

/** Project a world point with the calibrated camera into tangent space. */
export const toTan = (p: V3): V2 => [(p[0] - FINAL_POS[0]) / (FINAL_POS[2] - p[2]), (p[1] - FINAL_POS[1]) / (FINAL_POS[2] - p[2])];

/** Bounds of the word in tangent space (for framing and the mask texture). */
export const WORD_TAN = (() => {
  const [x0, y0] = wordToTan(-WORD_W / 2, 0);
  const [x1, y1] = wordToTan(WORD_W / 2, 1);
  return { x0, y0, x1, y1 };
})();
