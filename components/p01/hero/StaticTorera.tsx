// Frontal still of the sculpture from the calibrated viewpoint, derived from
// the same geometry as the WebGL scene. Used with reduced motion, without
// WebGL, when the scene fails, and without JavaScript.
import { FIN_LAMINAE, WORD_LAMINAE, LETTERS, toTan, wordToTan, type V3 } from "./torera";

const K = 1000;
const pt = (p: V3) => {
  const [x, y] = toTan(p);
  return `${(x * K).toFixed(1)},${(-y * K).toFixed(1)}`;
};
const FILL: V3 = [0.22, 0.42, 1];

function shade(n: V3) {
  const m = Math.hypot(...FILL);
  const d = Math.max(0, (n[0] * FILL[0] + n[2] * FILL[2]) / m);
  const k = 0.35 + 0.65 * d;
  return `rgb(${Math.round(58 * k + 14)},${Math.round(6 * k + 4)},${Math.round(8 * k + 5)})`;
}

const lam = (l: (typeof FIN_LAMINAE)[number]) => ({
  d: `M${l.quad.map(pt).join("L")}Z`,
  top: `M${pt(l.quad[3])}L${pt(l.quad[2])}`,
  fill: shade(l.n),
  depth: l.pivot[2],
});
const FINS = FIN_LAMINAE.map(lam).sort((a, b) => a.depth - b.depth);
const WORD = WORD_LAMINAE.map(lam);
const LETTER_PATH = LETTERS.map((l) =>
  l.rings
    .map((r) => "M" + r.map(([x, y]) => {
      const [tx, ty] = wordToTan(x, y);
      return `${(tx * K).toFixed(1)},${(-ty * K).toFixed(1)}`;
    }).join("L") + "Z")
    .join(""),
).join("");

export default function StaticTorera({ className }: { className?: string }) {
  return (
    <svg className={className} data-hero-static="" viewBox="-360 -215 720 360" preserveAspectRatio="xMidYMid meet" overflow="visible" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="st-halo" cx="0" cy="-150" r="420" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3a3534" />
          <stop offset="1" stopColor="#161618" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="st-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a0c0e" />
          <stop offset="0.35" stopColor="#1d0708" />
          <stop offset="1" stopColor="#0f0b0c" />
        </linearGradient>
      </defs>
      <rect x="-2000" y="-2000" width="4000" height="4000" fill="#121214" />
      <rect x="-2000" y="-2000" width="4000" height="2000" fill="url(#st-halo)" />
      <rect x="-2000" y={-(toTan([0, 0, -6])[1] * K)} width="4000" height="1600" fill="url(#st-floor)" />
      {FINS.map((f, i) => (
        <g key={i}>
          <path d={f.d} fill={f.fill} />
          <path d={f.top} stroke="#d2332c" strokeWidth="1.2" strokeOpacity="0.8" />
        </g>
      ))}
      {WORD.map((f, i) => (
        <g key={i}>
          <path d={f.d} fill={f.fill} />
          <path d={f.top} stroke="#e0443a" strokeWidth="1.4" />
        </g>
      ))}
      <path d={LETTER_PATH} fill="#e3d7c4" fillRule="evenodd" />
    </svg>
  );
}
