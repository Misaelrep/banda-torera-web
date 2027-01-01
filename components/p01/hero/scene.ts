// H01 · La materia del sonido — WebGL2 scene, one narrative clock.
//
// Acts (seconds):     0–0.9 membrane at eye level, edges just breaking it
//                   0.9–2.5 the call (left) and the answer (right) cross it
//                   2.5–4.4 where they meet, the laminae rise and turn
//                   4.4–6.2 the camera climbs to the calibrated viewpoint
//                   6.2–7.0 it settles exactly there: TORERA
// Rest: residual vibration, I01 local reflection, I02 taps.
// Scroll (I03): the laminae turn and gather in four groups around four
// paper edges, handing the light and the direction over to the archive.
import { LAMINAE, WORD_LAMINAE, FINAL_POS, CAM_H, WORD_TAN, type V3, type Lamina } from "./torera";
import { wordSdf, weaveTile, floorLight, LIGHTMAP, MASK_RECT, MASK_RANGE } from "./textures";

export const INTRO_END = 7;
const CAM_END = 6.9;
const BACK_DIR: V3 = norm([0.08, 0.52, -1]);
const FILL_DIR: V3 = norm([0.22, 0.42, 1]);

export type HeroHandle = {
  resonate(): void;
  setScroll(p: number): void;
  pointer(nx: number, ny: number, inside: boolean): void;
  tap(nx: number, ny: number): void;
  resize(): void;
  setActive(on: boolean): void;
  destroy(): void;
  /** QA: jump the narrative clock. */
  at(t: number): void;
  /** Lab: hold the assembled sculpture under a fixed camera (null releases). */
  lab(pos: V3 | null, look?: V3): void;
  readonly time: number;
  readonly tier: number;
  /** QA: camera, worst word-lamina offset from the calibrated pose, live taps, I01 amount. */
  probe(): { cam: V3; look: V3; offset: number; taps: number; cursor: number; scroll: number; software: boolean; msaa: boolean };
};
export type HeroEvents = {
  onRest?(): void;
  onFail?(why: string): void;
  onTier?(tier: number): void;
};

// ───────────────────────── math ─────────────────────────
function norm(v: V3): V3 {
  const m = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / m, v[1] / m, v[2] / m];
}
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scl = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const bez = (p: V3[], t: number): V3 => {
  const u = 1 - t;
  return add(add(scl(p[0], u * u * u), scl(p[1], 3 * u * u * t)), add(scl(p[2], 3 * u * t * t), scl(p[3], t * t * t)));
};
/** Damped spring step response (0 → 1). */
function spring(t: number, zeta: number, w: number) {
  if (t <= 0) return 0;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
}

// ───────────────────────── shaders ─────────────────────────
const COMMON = `#version 300 es
precision highp float;
uniform float uExpo;
vec3 outColor(vec3 x){
  x*=uExpo;
  vec3 t=clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.);
  float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  return sqrt(t)+(n-0.5)/255.; }
uniform vec3 uCam; uniform vec3 uBackDir; uniform vec3 uFillDir; uniform vec3 uToHalo;
uniform float uBack; uniform float uFill; uniform float uAmb;
float p8(float a){ a*=a; a*=a; return a*a; }
vec3 env(vec3 d){
  float a=max(dot(d,uToHalo),0.); float a8=p8(a); float a64=p8(a8);
  vec3 base=mix(vec3(0.0105,0.0105,0.0115),vec3(0.017,0.017,0.0185),clamp(d.y*1.1+0.22,0.,1.));
  return base+vec3(1.0,0.88,0.82)*(a64*0.035+a8*0.0022)*uBack; }
`;

const BG_VS = `#version 300 es
out vec2 vNdc; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vNdc=p*2.-1.; gl_Position=vec4(vNdc,1.,1.); }`;
const BG_FS = `${COMMON}
in vec2 vNdc; out vec4 o; uniform vec3 uCX; uniform vec3 uCY; uniform vec3 uCZ; uniform vec4 uTan;
void main(){ vec3 d=normalize(uCX*(vNdc.x+uTan.z)*uTan.x+uCY*(vNdc.y+uTan.w)*uTan.y-uCZ);
  o=vec4(outColor(env(d)),1.); }`;

const MEM_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 aXZ;
uniform mat4 uVP; uniform float uTime; uniform int uImpN; uniform vec4 uImpA[24]; uniform vec4 uImpB[24];
out vec3 vPos; out vec3 vN; out float vE;
void main(){
  vec2 p=aXZ; float h=0.; vec2 g=vec2(0.); float e=0.;
  for(int i=0;i<24;i++){ if(i>=uImpN) break;
    vec4 a=uImpA[i]; vec4 b=uImpB[i]; float tt=uTime-a.z; if(tt<0.) continue;
    vec2 d=p-a.xy; float r=length(d)+1e-4; float x=r-b.x*tt; float s2=b.y*b.y;
    if(x*x>9.*s2) continue;
    float en=exp(-x*x/s2);
    float A=a.w*exp(-tt*b.w)/sqrt(1.+r*0.8);
    float c=cos(b.z*x), s=sin(b.z*x);
    h+=A*en*c; g+=A*en*(-2.*x/s2*c-b.z*s)*d/r; e+=abs(A)*en*max(c,0.); }
  // residual breathing of the fabric
  float rb=0.0045; float sx=sin(p.x*1.6+uTime*1.1), cx=cos(p.x*1.6+uTime*1.1), sz=sin(p.y*1.25-uTime*0.8), cz=cos(p.y*1.25-uTime*0.8);
  h+=rb*sx*sz; g+=rb*vec2(1.6*cx*sz,1.25*sx*cz);
  vPos=vec3(p.x,h,p.y); vN=vec3(-g.x,1.,-g.y); vE=e;
  gl_Position=uVP*vec4(vPos,1.); }`;

const MEM_FS = `${COMMON}
in vec3 vPos; in vec3 vN; in float vE; out vec4 o;
uniform sampler2D uWeave; uniform sampler2D uLight; uniform vec4 uLightRect; uniform float uSculpt;
void main(){
  vec2 uv=vPos.xz*5.2632;
  vec4 tw=texture(uWeave,uv);
  vec2 fw=fwidth(uv); float detail=clamp(1.-(max(fw.x,fw.y)-0.05)*2.857,0.,1.);
  vec2 tn=(tw.xy*2.-1.)*0.85*detail;
  vec3 n=normalize(vec3(vN.x+tn.x,vN.y,vN.z+tn.y));
  vec3 v=normalize(uCam-vPos);
  float yarn=mix(0.62,tw.a,detail);
  vec3 red=vec3(0.085,0.0048,0.0065)*(0.45+0.75*yarn);
  vec2 lu=(vPos.xz-uLightRect.xy)/uLightRect.zw;
  float inside=step(0.,lu.x)*step(lu.x,1.)*step(0.,lu.y)*step(lu.y,1.)*uSculpt;
  vec2 lm=mix(vec2(1.),texture(uLight,clamp(lu,0.,1.)).rg,inside);
  float back=uBack*lm.r;
  vec3 hb=normalize(uBackDir+v);
  vec3 c=red*(uAmb*(0.5+0.5*n.y)*lm.g+uFill*0.45*max(dot(n,uFillDir),0.)*lm.g+back*0.55*max(dot(n,uBackDir),0.));
  float r1=1.-max(dot(n,v),0.); r1*=r1;
  float sp=max(dot(n,hb),0.); sp*=sp; sp*=sp; sp*=sp; sp*=sp; sp*=sp;
  c+=vec3(0.30,0.028,0.026)*back*(r1*r1*0.3+sp*0.6*yarn);
  c+=vec3(0.75,0.045,0.04)*vE*(0.5+back)*2.2;
  float fog=smoothstep(8.,15.5,length(vPos.xz-vec2(0.,-1.)));
  if(fog>0.) c=mix(c,env(-v),fog);
  o=vec4(outColor(c),1.); }`;

const LAM_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUV;
layout(location=3) in vec4 aInfo; layout(location=4) in vec3 aPivot;
uniform mat4 uVP; uniform vec4 uT[96];
out vec3 vPos; out vec3 vN; out vec3 vRest; out vec2 vUV; flat out vec4 vInfo;
mat3 rotY(float a){ float c=cos(a),s=sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }
mat3 rotX(float a){ float c=cos(a),s=sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }
mat3 rotZ(float a){ float c=cos(a),s=sin(a); return mat3(c,s,0, -s,c,0, 0,0,1); }
void main(){
  int i=int(aInfo.x+0.5); vec4 a=uT[2*i]; vec4 b=uT[2*i+1];
  mat3 R=rotY(a.w)*rotX(b.x)*rotZ(b.y);
  vec3 p=R*(aPos-aPivot)*b.w+aPivot+a.xyz;
  vPos=p; vN=R*aNrm; vRest=aPos; vUV=aUV; vInfo=vec4(aInfo.xyz,b.z);
  gl_Position=uVP*vec4(p,1.); }`;

const LAM_FS = `${COMMON}
in vec3 vPos; in vec3 vN; in vec3 vRest; in vec2 vUV; flat in vec4 vInfo; out vec4 o;
uniform sampler2D uMask; uniform vec4 uMaskRect; uniform vec3 uF; uniform float uRange;
uniform vec3 uCursor; uniform float uCursorAmt;
void main(){
  float kind=vInfo.y;
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
  vec3 v=normalize(uCam-vPos);
  float ink=0.;
  vec3 red=vec3(0.1,0.005,0.0065);
  vec3 alb=red; float gloss=1.;
  if(kind<0.5){
    vec2 t=(vRest.xy-uF.xy)/(uF.z-vRest.z);
    float sd=(texture(uMask,(t-uMaskRect.xy)*uMaskRect.zw).r-0.5)*2.*uRange;
    ink=clamp(0.5-sd/max(fwidth(sd),1e-3),0.,1.);
    alb=mix(red,vec3(0.84,0.75,0.6),ink); gloss=1.-ink;
  } else if(kind>3.5){ alb=vec3(0.50,0.46,0.39)*(kind>4.5?1.15:1.); gloss=0.; }
  float ground=0.5+0.5*smoothstep(0.,0.9,vPos.y);
  float ndf=max(dot(n,uFillDir),0.), ndb=max(dot(n,uBackDir),0.);
  float r1=1.-max(dot(n,v),0.); float F=0.045+0.955*r1*r1*r1*r1*r1;
  vec3 c=alb*(uAmb*(0.55+0.45*n.y)*ground+uFill*ndf*mix(0.78,1.,ground)*mix(0.5,1.,1.-gloss)+uBack*ndb*1.6);
  if(gloss>0.){
    // finite key positions keep the enamel highlights local on flat plates
    vec3 lf=normalize(vec3(6.,7.,20.)-vPos), lb=normalize(vec3(0.,7.5,-14.)-vPos);
    float sf=p8(max(dot(n,normalize(lf+v)),0.)); float sb=p8(max(dot(n,normalize(lb+v)),0.));
    c+=gloss*vec3(1.,0.8,0.78)*F*(p8(p8(sf))*uFill*7.+p8(sb)*uBack*3.)+gloss*F*env(reflect(-v,n))*vec3(1.,0.7,0.68);
  }
  if(gloss<1.){
    // ivory: wrapped fill so every fragment reads as one surface
    float wrap=0.5+0.5*dot(n,uFillDir);
    c=mix(c,alb*(uAmb*0.8+uFill*(0.62+0.38*wrap)*mix(0.82,1.,ground)+uBack*ndb),1.-gloss);
  }
  // architectural edges: bevels on the fronts catch the back light
  if(kind<1.5){
    float w=vInfo.z, u=vUV.x;
    float rimS=max(exp(-u*90.),exp(-(w-u)*90.))*(1.-ink);
    float rimT=exp(-vUV.y*70.);
    c+=vec3(1.05,0.09,0.065)*uBack*(rimT*0.8+rimS*0.22)*(0.6+0.4*ground);
  }
  // I01: a local reflection that follows the visitor's hand
  if(uCursorAmt>0.002){
    vec3 lc=normalize(uCursor+vec3(0.,0.4,2.6)-vPos); vec2 dd=vPos.xy-uCursor.xy;
    float near=exp(-dot(dd,dd)*0.625);
    c+=uCursorAmt*near*(gloss*vec3(1.,0.62,0.55)*F*p8(p8(max(dot(n,normalize(lc+v)),0.)))*3.2+(1.-gloss)*alb*0.07*max(dot(n,lc),0.));
  }
  // emergence: light escaping through the slit in the fabric
  if(vInfo.w>0.) c+=vec3(0.8,0.07,0.05)*vInfo.w*exp(-max(vPos.y,0.)*12.5);
  float d=length(vPos-uCam); if(d>24.) c=mix(c,env(-v),smoothstep(24.,34.,d));
  o=vec4(outColor(c),1.); }`;

// ───────────────────────── geometry ─────────────────────────
type Slot = { pivot: V3; rest: Lamina | null; hmax: number };
const PAPER_N = 4;
const PAPER = 1.32;

function buildLaminae() {
  const f: number[] = [];
  const slots: Slot[] = [];
  const push = (p: V3, n: V3, uv: [number, number], id: number, kind: number, w: number, pivot: V3) =>
    f.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1], id, kind, w, 0, pivot[0], pivot[1], pivot[2]);
  const quad = (a: V3, b: V3, c: V3, d: V3, n: V3, id: number, kind: number, w: number, pivot: V3, uvs?: [number, number][]) => {
    const u = uvs || [[0, 0], [0, 0], [0, 0], [0, 0]];
    push(a, n, u[0], id, kind, w, pivot); push(b, n, u[1], id, kind, w, pivot); push(c, n, u[2], id, kind, w, pivot);
    push(a, n, u[0], id, kind, w, pivot); push(c, n, u[2], id, kind, w, pivot); push(d, n, u[3], id, kind, w, pivot);
  };
  LAMINAE.forEach((l, id) => {
    const [bl, br, tr, tl] = l.quad;
    const w = Math.hypot(br[0] - bl[0], br[2] - bl[2]);
    const kind = l.word ? 0 : 1;
    const back = (p: V3): V3 => {
      if (l.extrude === "ray") {
        const d = sub(p, FINAL_POS), len = Math.hypot(d[0], d[1], d[2]);
        return add(p, scl(d, l.thick / len));
      }
      return sub(p, scl(l.n, l.thick));
    };
    const [bb, bbr, btr, btl] = [back(bl), back(br), back(tr), back(tl)];
    const center = scl(add(add(bl, br), add(tr, tl)), 0.25);
    const outward = (a: V3, b: V3, c: V3) => {
      let n = norm(cross(sub(b, a), sub(c, a)));
      const mid = scl(add(add(a, b), c), 1 / 3);
      if (dot(n, sub(mid, sub(center, scl(l.n, l.thick / 2)))) < 0) n = scl(n, -1);
      return n;
    };
    quad(bl, br, tr, tl, l.n, id, kind, w, l.pivot, [[0, tl[1]], [w, tr[1]], [w, 0], [0, 0]]);
    quad(bbr, bb, btl, btr, scl(l.n, -1), id, 3, w, l.pivot);
    quad(bl, tl, btl, bb, outward(bl, tl, btl), id, 2, w, l.pivot);
    quad(br, bbr, btr, tr, outward(br, bbr, btr), id, 2, w, l.pivot);
    quad(tl, tr, btr, btl, outward(tl, tr, btr), id, 2, w, l.pivot);
    slots.push({ pivot: l.pivot, rest: l, hmax: Math.max(tl[1], tr[1]) });
  });
  // Four paper boards (I03): built at the origin, placed by their slot.
  for (let k = 0; k < PAPER_N; k++) {
    const id = LAMINAE.length + k, s = PAPER / 2, t = 0.028, o: V3 = [0, 0, 0];
    const P = (x: number, y: number, z: number): V3 => [x, y, z];
    quad(P(-s, 0, t), P(s, 0, t), P(s, PAPER, t), P(-s, PAPER, t), [0, 0, 1], id, 4, PAPER, o);
    quad(P(s, 0, -t), P(-s, 0, -t), P(-s, PAPER, -t), P(s, PAPER, -t), [0, 0, -1], id, 4, PAPER, o);
    quad(P(-s, 0, -t), P(-s, 0, t), P(-s, PAPER, t), P(-s, PAPER, -t), [-1, 0, 0], id, 5, PAPER, o);
    quad(P(s, 0, t), P(s, 0, -t), P(s, PAPER, -t), P(s, PAPER, t), [1, 0, 0], id, 5, PAPER, o);
    quad(P(-s, PAPER, t), P(s, PAPER, t), P(s, PAPER, -t), P(-s, PAPER, -t), [0, 1, 0], id, 5, PAPER, o);
    slots.push({ pivot: o, rest: null, hmax: PAPER });
  }
  return { data: new Float32Array(f), count: f.length / 15, slots };
}

function buildMembrane(nx = 150, nz = 96) {
  // Denser near the sculpture and the opening shot, coarser at the rim.
  const warp = (u: number) => Math.sign(u) * Math.pow(Math.abs(u), 1.45);
  const xs: number[] = [], zs: number[] = [];
  for (let i = 0; i <= nx; i++) xs.push(warp((i / nx) * 2 - 1) * 24);
  for (let j = 0; j <= nz; j++) zs.push(-1 + warp((j / nz) * 2 - 1) * 15);
  const v = new Float32Array((nx + 1) * (nz + 1) * 2);
  let k = 0;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { v[k++] = xs[i]; v[k++] = zs[j]; }
  const idx = new Uint32Array(nx * nz * 6);
  k = 0;
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d;
    }
  return { v, idx };
}

// ───────────────────────── waves ─────────────────────────
type Imp = { x: number; z: number; t0: number; amp: number; c: number; s: number; k: number; d: number };
const CALL: Imp = { x: -5.2, z: 3.7, t0: 0.9, amp: 0.2, c: 4, s: 0.55, k: 3, d: 0.36 };
const ANSWER: Imp = { x: 5.1, z: 2.3, t0: 1.45, amp: 0.2, c: 4.6, s: 0.5, k: 3.4, d: 0.36 };
const MEET = 2.5;
const MEET_AT: [number, number] = [0.5, 0.4];

function waveAt(list: Imp[], t: number, x: number, z: number) {
  let h = 0, gx = 0, gz = 0;
  for (const w of list) {
    const tt = t - w.t0;
    if (tt < 0) continue;
    const dx = x - w.x, dz = z - w.z, r = Math.hypot(dx, dz) + 1e-4, q = r - w.c * tt, s2 = w.s * w.s;
    const en = Math.exp((-q * q) / s2);
    if (en < 1e-4) continue;
    const A = (w.amp * Math.exp(-tt * w.d)) / Math.sqrt(1 + r * 0.8);
    const c = Math.cos(w.k * q), s = Math.sin(w.k * q);
    h += A * en * c;
    const dh = A * en * ((-2 * q) / s2 * c - w.k * s);
    gx += (dh * dx) / r;
    gz += (dh * dz) / r;
  }
  return { h, gx, gz };
}

// ───────────────────────── GL helpers ─────────────────────────
function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const mk = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  };
  const p = gl.createProgram()!;
  const a = mk(gl.VERTEX_SHADER, vs), b = mk(gl.FRAGMENT_SHADER, fs);
  gl.attachShader(p, a);
  gl.attachShader(p, b);
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
  gl.deleteShader(a);
  gl.deleteShader(b);
  const cache = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(p, name));
    return cache.get(name)!;
  };
  return { p, u };
}

function perspective(tanY: number, aspect: number, sx: number, sy: number, near = 0.05, far = 80) {
  const f = 1 / tanY;
  const m = new Float32Array(16);
  m[0] = f / aspect;
  m[5] = f;
  m[8] = sx;
  m[9] = sy;
  m[10] = (far + near) / (near - far);
  m[11] = -1;
  m[14] = (2 * far * near) / (near - far);
  return m;
}
function lookAt(eye: V3, target: V3) {
  const z = norm(sub(eye, target)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
  const m = new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
  return { m, x, y, z };
}
function mul(a: Float32Array, b: Float32Array) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
}

// ───────────────────────── framing ─────────────────────────
/** Lens for a viewport: the word fills a set share of it at the calibrated view. */
export function framing(w: number, h: number) {
  const aspect = w / h;
  const portrait = aspect < 0.9;
  const fw = portrait ? 0.86 : 0.6;
  const tanX = WORD_TAN.x1 / fw;
  const halfH = (WORD_TAN.y1 - WORD_TAN.y0) / 2;
  const tanY = Math.max(tanX / aspect, halfH / (portrait ? 0.3 : 0.4));
  const lift = portrait ? 0.2 : 0.07; // where the word sits above the centre (NDC)
  return { aspect, tanY, sx: 0, sy: -lift, portrait };
}

// Camera: from eye level on the membrane to the calibrated viewpoint.
const CAM_PATH: V3[] = [[-5.4, 0.42, 6.9], [-5.7, 0.95, 11.8], [-1.7, 2.35, 14.3], FINAL_POS];
const LOOK_PATH: V3[] = [[1.4, -1.3, -0.8], [0.9, 0.2, -0.6], [0.15, 1.85, -0.1], [0, CAM_H, 0]];
const CAM_PATH_M: V3[] = [[-3.9, 0.46, 6.4], [-4.2, 0.8, 10.6], [-1.5, 2.45, 14.4], FINAL_POS];
const LOOK_PATH_M: V3[] = [[1.0, -1.2, -0.6], [0.7, 0.25, -0.5], [0.12, 1.85, -0.1], [0, CAM_H, 0]];

/** Camera progress along the path: slow drift, then a continuous climb that lands with zero velocity. */
function camS(t: number) {
  const D = 2.45, s0 = 0.035;
  if (t <= D) return s0 * (t / D);
  const u = clamp((t - D) / (CAM_END - D));
  const m0 = (s0 / D) * (CAM_END - D);
  return (2 * u ** 3 - 3 * u ** 2 + 1) * s0 + (u ** 3 - 2 * u ** 2 + u) * m0 + (-2 * u ** 3 + 3 * u ** 2);
}

// I03 hand-over: four groups receding to the right, as the archive opens.
const GROUPS = [
  { c: [-1.2, 0, 2.2] as V3, yaw: -1.12 },
  { c: [2.2, 0, -1.6] as V3, yaw: -1.08 },
  { c: [5.2, 0, -5.4] as V3, yaw: -1.04 },
  { c: [8.0, 0, -9.2] as V3, yaw: -1.0 },
];
const I03_POS: V3 = [-1.6, 1.55, 12.6];
const I03_LOOK: V3 = [0.9, 1.55, -3];
const I03_POS_M: V3 = [-0.6, 1.6, 15];
const I03_LOOK_M: V3 = [2.6, 1.5, -4];
const FLOAT = 0.42; // the stacks leave the floor, as the archive's sleeves do

// ───────────────────────── scene ─────────────────────────
export type HeroOptions = { antialias?: boolean; tier?: number; governor?: boolean };
/** A renderer that draws on the CPU (no usable GPU driver): start lean. */
function softwareRenderer(): boolean {
  try {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) return false;
    const info = probe.getExtension("WEBGL_debug_renderer_info");
    const name = String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER));
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

export function createHero(canvas: HTMLCanvasElement, ev: HeroEvents = {}, opt: HeroOptions = {}): HeroHandle | null {
  const soft = opt.antialias === undefined && opt.tier === undefined && softwareRenderer();
  const gl = canvas.getContext("webgl2", { antialias: opt.antialias ?? !soft, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
  if (!gl) return null;
  let progs: { bg: ReturnType<typeof program>; mem: ReturnType<typeof program>; lam: ReturnType<typeof program> };
  try {
    progs = { bg: program(gl, BG_VS, BG_FS), mem: program(gl, MEM_VS, MEM_FS), lam: program(gl, LAM_VS, LAM_FS) };
  } catch (e) {
    ev.onFail?.(String(e));
    return null;
  }
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");

  // Textures
  const tex = (unit: number) => {
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    return t;
  };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const sdf = wordSdf(1536);
  const tMask = tex(0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, sdf.width, sdf.height, 0, gl.RED, gl.UNSIGNED_BYTE, sdf.data);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const weave = weaveTile();
  const tWeave = tex(1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, weave.size, weave.size, 0, gl.RGBA, gl.UNSIGNED_BYTE, weave.data);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  const tLight = tex(2);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, LIGHTMAP.w, LIGHTMAP.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, floorLight(BACK_DIR));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  // Buffers
  const lam = buildLaminae();
  const vaoLam = gl.createVertexArray()!;
  gl.bindVertexArray(vaoLam);
  const bLam = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, bLam);
  gl.bufferData(gl.ARRAY_BUFFER, lam.data, gl.STATIC_DRAW);
  const st = 15 * 4;
  [[0, 3, 0], [1, 3, 3], [2, 2, 6], [3, 4, 8], [4, 3, 12]].forEach(([loc, n, off]) => {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, n, gl.FLOAT, false, st, off * 4);
  });
  const mem = buildMembrane();
  const vaoMem = gl.createVertexArray()!;
  gl.bindVertexArray(vaoMem);
  const bMem = gl.createBuffer()!, bIdx = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, bMem);
  gl.bufferData(gl.ARRAY_BUFFER, mem.v, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mem.idx, gl.STATIC_DRAW);
  const memCount = mem.idx.length;
  const vaoBg = gl.createVertexArray()!;
  gl.bindVertexArray(null);

  // ─── state ───
  const mobile = () => canvas.clientWidth / Math.max(1, canvas.clientHeight) < 0.9;
  let time = 0, last = 0, raf = 0, active = false, destroyed = false, restFired = false;
  let scrollP = 0, scrollS = 0;
  let cursor: V3 = [0, CAM_H, 1.5], cursorT: V3 = [0, CAM_H, 1.5], cursorAmt = 0, cursorIn = false;
  const taps: Imp[] = [];
  let tapN = 0, lastTap = -10;
  const ripples: Imp[] = [];
  // each word lamina leaves a small ring in the fabric as it breaks through
  const delays = lam.slots.map((s, i) => {
    if (i >= LAMINAE.length) return 0;
    const d = Math.hypot(s.pivot[0] - MEET_AT[0], s.pivot[2] - MEET_AT[1]);
    return MEET + 0.06 + d * (i < WORD_LAMINAE.length ? 0.1 : 0.075);
  });
  WORD_LAMINAE.forEach((l, i) => ripples.push({ x: l.pivot[0], z: l.pivot[2], t0: delays[i], amp: 0.05, c: 2.2, s: 0.28, k: 6, d: 1.3 }));
  const T = new Float32Array(96 * 4);
  const impA = new Float32Array(24 * 4), impB = new Float32Array(24 * 4);

  // quality tiers: render scale over the device pixel ratio
  const SCALES = [1, 0.82, 0.68, 0.56, 0.46];
  let tier = opt.tier ?? (soft ? 2 : 0), frames = 0, acc = 0, slow = 0;
  let W = 0, H = 0, lens = framing(1, 1);
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, mobile() ? 2 : 1.75) * SCALES[tier];
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (w !== W || h !== H) {
      canvas.width = W = w;
      canvas.height = H = h;
    }
    lens = framing(canvas.clientWidth || 1, canvas.clientHeight || 1);
  }
  resize();

  function lights(t: number, p: number) {
    const a = smooth((t - 0.9) / 1.6), b = smooth((t - 2.5) / 2.2), c = smooth((t - 4.4) / 2.4);
    let back = 0.45 + 0.2 * a + 0.25 * b + 0.15 * c;
    let fill = 0.1 + 0.08 * a + 0.2 * b + 0.34 * c;
    let amb = 0.5 + 0.2 * c;
    const q = smooth(p);
    back = lerp(back, 0.3, q);
    fill = lerp(fill, 0.26, q);
    amb = lerp(amb, 0.4, q);
    return { back, fill, amb, expo: lerp(1, 0.5, q) };
  }

  let labCam: { pos: V3; look: V3 } | null = null;
  let lastCam: { pos: V3; look: V3 } = { pos: FINAL_POS, look: [0, CAM_H, 0] };
  function camera(t: number, p: number) {
    if (labCam) return labCam;
    const m = lens.portrait;
    const s = camS(t);
    let pos = bez(m ? CAM_PATH_M : CAM_PATH, s), look = bez(m ? LOOK_PATH_M : LOOK_PATH, s);
    if (t >= CAM_END) {
      pos = FINAL_POS;
      look = [0, CAM_H, 0];
    }
    const q = smooth(p);
    if (q > 0) {
      pos = lerp3(pos, m ? I03_POS_M : I03_POS, q);
      look = lerp3(look, m ? I03_LOOK_M : I03_LOOK, q);
    }
    return { pos, look };
  }

  function frame() {
    const t = time, p = scrollS;
    const waves = [CALL, ANSWER, ...ripples, ...taps];
    // laminae: rise, turn into alignment, ride the waves, then (I03) regroup
    const sculpt = smooth((t - MEET) / 2.6);
    lam.slots.forEach((s, i) => {
      const o = i * 8;
      if (i >= LAMINAE.length) {
        const k = i - LAMINAE.length, g = GROUPS[k];
        const e = smooth((p - 0.18 - k * 0.05) / 0.5);
        T[o] = g.c[0];
        T[o + 1] = lerp(-PAPER - 0.3, FLOAT, e);
        T[o + 2] = g.c[2];
        T[o + 3] = g.yaw + lerp(-0.9, 0, e);
        T[o + 4] = T[o + 5] = T[o + 6] = 0;
        T[o + 7] = 1;
        return;
      }
      const word = i < WORD_LAMINAE.length;
      const tau = t - delays[i];
      const rise = t >= INTRO_END ? 1 : spring(tau, 0.82, 5.2);
      const turn = t >= INTRO_END ? 1 : spring(tau - 0.1, 0.5, 4.2);
      const hidden = word ? s.hmax - 0.035 : s.hmax + 0.12;
      let dy = -(1 - rise) * hidden;
      let yaw = (1 - turn) * (i % 2 ? 0.55 : -0.5);
      const wv = waveAt(waves, t, s.pivot[0], s.pivot[2]);
      dy += wv.h * 0.55 * rise;
      let tx = -wv.gz * 0.18, tz = wv.gx * 0.18;
      let dx = 0, dz = 0, scale = 1;
      if (p > 0) {
        if (word) {
          // a stack of plates behind each paper edge: four sleeves in waiting
          const k = Math.min(3, Math.floor((i / WORD_LAMINAE.length) * 4));
          const first = Math.round((k * WORD_LAMINAE.length) / 4);
          const j = i - first;
          const g = GROUPS[k];
          const e = smooth((p - k * 0.05 - j * 0.025) / 0.62);
          const back: V3 = [-Math.sin(g.yaw), 0, -Math.cos(g.yaw)];
          const gap = 0.1 + j * 0.085;
          dx = (g.c[0] + back[0] * gap - s.pivot[0]) * e;
          dz = (g.c[2] + back[2] * gap - s.pivot[2]) * e;
          const restYaw = Math.atan2(s.rest!.n[0], s.rest!.n[2]);
          yaw = yaw * (1 - e) + (g.yaw + j * 0.025 - restYaw) * e;
          dy = dy * (1 - e) + FLOAT * e;
          tx *= 1 - e;
          tz *= 1 - e;
          scale = lerp(1, 1.26 / s.hmax, e);
        } else {
          dy -= (s.hmax + 0.15) * smooth(p / 0.6);
        }
      }
      T[o] = dx;
      T[o + 1] = dy;
      T[o + 2] = dz;
      T[o + 3] = yaw;
      T[o + 4] = tx;
      T[o + 5] = tz;
      T[o + 6] = t < INTRO_END ? clamp(tau * 6) * Math.exp(-Math.max(0, tau) * 2.2) * 0.9 : 0;
      T[o + 7] = scale;
    });

    // waves: keep the live ones, nearest to now
    const live = waves.filter((w) => t - w.t0 > -0.05 && t - w.t0 < 6).slice(-24);
    live.forEach((w, i) => {
      impA.set([w.x, w.z, w.t0, w.amp], i * 4);
      impB.set([w.c, w.s, w.k, w.d], i * 4);
    });

    const { pos, look } = camera(t, p);
    lastCam = { pos, look };
    const V = lookAt(pos, look);
    const P = perspective(lens.tanY, lens.aspect, lens.sx, lens.sy);
    const VP = mul(P, V.m);
    const L = lights(t, p);
    // I01 only at rest, and never against the hand-over
    const wantCursor = cursorIn && t >= INTRO_END && p < 0.02 ? 1 : 0;
    cursorAmt += (wantCursor - cursorAmt) * 0.08;
    cursor = lerp3(cursor, cursorT, 0.12);

    gl!.viewport(0, 0, W, H);
    gl!.enable(gl!.DEPTH_TEST);
    gl!.clear(gl!.DEPTH_BUFFER_BIT | gl!.COLOR_BUFFER_BIT);
    const halo: V3 = [0, 7.2, -13];
    const common = (pr: ReturnType<typeof program>) => {
      gl!.useProgram(pr.p);
      gl!.uniform3fv(pr.u("uCam"), pos);
      gl!.uniform3fv(pr.u("uBackDir"), BACK_DIR);
      gl!.uniform3fv(pr.u("uFillDir"), FILL_DIR);
      gl!.uniform1f(pr.u("uBack"), L.back);
      gl!.uniform1f(pr.u("uFill"), L.fill);
      gl!.uniform1f(pr.u("uAmb"), L.amb * 0.05);
      gl!.uniform1f(pr.u("uExpo"), L.expo);
      gl!.uniform3fv(pr.u("uToHalo"), norm(sub(halo, pos)));
    };
    // laminae
    const l = progs.lam;
    common(l);
    gl!.uniformMatrix4fv(l.u("uVP"), false, VP);
    gl!.uniform4fv(l.u("uT"), T);
    gl!.uniform1i(l.u("uMask"), 0);
    gl!.uniform4f(l.u("uMaskRect"), MASK_RECT.x0, MASK_RECT.y0, 1 / (MASK_RECT.x1 - MASK_RECT.x0), 1 / (MASK_RECT.y1 - MASK_RECT.y0));
    gl!.uniform3fv(l.u("uF"), FINAL_POS);
    gl!.uniform1f(l.u("uRange"), MASK_RANGE);
    gl!.uniform3fv(l.u("uCursor"), cursor);
    gl!.uniform1f(l.u("uCursorAmt"), cursorAmt);
    gl!.bindVertexArray(vaoLam);
    gl!.drawArrays(gl!.TRIANGLES, 0, lam.count);
    // membrane
    const m = progs.mem;
    common(m);
    gl!.uniformMatrix4fv(m.u("uVP"), false, VP);
    gl!.uniform1f(m.u("uTime"), t);
    gl!.uniform1i(m.u("uImpN"), live.length);
    gl!.uniform4fv(m.u("uImpA"), impA);
    gl!.uniform4fv(m.u("uImpB"), impB);
    gl!.uniform1i(m.u("uWeave"), 1);
    gl!.uniform1i(m.u("uLight"), 2);
    gl!.uniform4f(m.u("uLightRect"), LIGHTMAP.x0, LIGHTMAP.z0, LIGHTMAP.x1 - LIGHTMAP.x0, LIGHTMAP.z1 - LIGHTMAP.z0);
    gl!.uniform1f(m.u("uSculpt"), sculpt * (1 - smooth(p / 0.5)));
    gl!.bindVertexArray(vaoMem);
    gl!.drawElements(gl!.TRIANGLES, memCount, gl!.UNSIGNED_INT, 0);
    // background
    const bg = progs.bg;
    common(bg);
    gl!.uniform3fv(bg.u("uCX"), V.x);
    gl!.uniform3fv(bg.u("uCY"), V.y);
    gl!.uniform3fv(bg.u("uCZ"), V.z);
    gl!.uniform4f(bg.u("uTan"), lens.tanY * lens.aspect, lens.tanY, lens.sx, lens.sy);
    gl!.depthFunc(gl!.LEQUAL);
    gl!.depthMask(false);
    gl!.bindVertexArray(vaoBg);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    gl!.depthMask(true);
    gl!.depthFunc(gl!.LESS);
    gl!.bindVertexArray(null);
  }

  function loop(now: number) {
    raf = 0;
    if (!active || destroyed) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    // I03 has priority: a visitor who scrolls early never waits for the intro
    const speed = time < INTRO_END && scrollP > 0.02 ? 3.5 : 1;
    time += dt * speed;
    scrollS += (scrollP - scrollS) * (1 - Math.exp(-dt * 9));
    if (Math.abs(scrollP - scrollS) < 1e-4) scrollS = scrollP;
    if (!restFired && time >= INTRO_END) {
      restFired = true;
      ev.onRest?.();
    }
    // drop taps that have died out
    while (taps.length && time - taps[0].t0 > 6) taps.shift();
    frame();
    governor(dt);
    raf = requestAnimationFrame(loop);
  }

  function governor(dt: number) {
    if (!dt || opt.governor === false) return;
    frames++;
    acc += dt;
    if (acc < 1.2) return;
    const fps = frames / acc;
    frames = 0;
    acc = 0;
    if (fps < 38 && tier < SCALES.length - 1) {
      tier++;
      resize();
      ev.onTier?.(tier);
    } else if (fps < 14 && tier === SCALES.length - 1 && scrollP < 0.05) {
      // a walk-through that cannot stay fluid gives way to the still
      if (++slow >= 4) ev.onFail?.("slow");
    } else slow = 0;
  }

  function setActive(on: boolean) {
    if (destroyed || on === active) return;
    active = on;
    last = 0;
    // nothing is drawn while away: settle the hand-over where the reader left it
    if (!on) scrollS = scrollP;
    if (on && !raf) raf = requestAnimationFrame(loop);
    if (!on && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  const onLost = (e: Event) => {
    e.preventDefault();
    setActive(false);
    ev.onFail?.("context-lost");
  };
  canvas.addEventListener("webglcontextlost", onLost);

  /** Screen (NDC) → point on the membrane plane. */
  function groundHit(nx: number, ny: number): [number, number] | null {
    const { pos, look } = camera(time, scrollS);
    const V = lookAt(pos, look);
    const dx = (nx + lens.sx) * lens.tanY * lens.aspect, dy = (ny + lens.sy) * lens.tanY;
    const d = norm(add(add(scl(V.x, dx), scl(V.y, dy)), scl(V.z, -1)));
    if (d[1] > -0.01) return null;
    const s = -pos[1] / d[1];
    return [pos[0] + d[0] * s, pos[2] + d[2] * s];
  }

  function emit(x: number, z: number) {
    if (time - lastTap < 0.3) return;
    lastTap = time;
    const v = tapN++ % 3;
    taps.push({ x, z, t0: time, amp: [0.085, -0.07, 0.1][v], c: 3.3, s: 0.5, k: [3.1, 3.6, 2.7][v], d: 0.55 });
    while (taps.length > 3) taps.shift();
  }

  return {
    resonate() {
      if (scrollP > 0.02) return;
      const spots: [number, number][] = [[-3.6, 2.6], [3.4, 2.3], [0.2, 3.3]];
      const [x, z] = spots[tapN % 3];
      emit(x, z);
    },
    tap(nx, ny) {
      if (scrollP > 0.02) return;
      const g = groundHit(nx, ny);
      if (g && Math.abs(g[0]) < 18 && g[1] > -8 && g[1] < 9) emit(g[0], g[1]);
    },
    pointer(nx, ny, inside) {
      cursorIn = inside;
      const d = CAM_H;
      // the reflection travels on a plane just in front of the word
      const z = 1.5;
      cursorT = [(nx + lens.sx) * lens.tanY * lens.aspect * (FINAL_POS[2] - z), d + (ny + lens.sy) * lens.tanY * (FINAL_POS[2] - z), z];
    },
    setScroll(p) {
      scrollP = clamp(p);
      if (!active && !destroyed) scrollS = scrollP;
    },
    resize,
    setActive,
    lab(pos, look) {
      labCam = pos && look ? { pos, look } : null;
      if (labCam) time = Math.max(time, INTRO_END + 1);
      frame();
    },
    at(t) {
      time = t;
      if (t >= INTRO_END && !restFired) {
        restFired = true;
        ev.onRest?.();
      } else if (t < INTRO_END) restFired = false;
      frame();
    },
    destroy() {
      destroyed = true;
      setActive(false);
      canvas.removeEventListener("webglcontextlost", onLost);
      [tMask, tWeave, tLight].forEach((t) => gl.deleteTexture(t));
      [bLam, bMem, bIdx].forEach((b) => gl.deleteBuffer(b));
      [vaoLam, vaoMem, vaoBg].forEach((v) => gl.deleteVertexArray(v));
      Object.values(progs).forEach((p) => gl.deleteProgram(p.p));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
    probe() {
      let offset = 0;
      for (let i = 0; i < WORD_LAMINAE.length; i++) for (let k = 0; k < 6; k++) offset = Math.max(offset, Math.abs(T[i * 8 + k]));
      return { cam: lastCam.pos, look: lastCam.look, offset, taps: taps.length, cursor: cursorAmt, scroll: scrollS, software: soft, msaa: !!gl.getContextAttributes()?.antialias };
    },
    get time() {
      return time;
    },
    get tier() {
      return tier;
    },
  };
}
