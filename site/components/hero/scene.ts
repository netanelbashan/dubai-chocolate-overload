import { asset } from "@/lib/asset";
import * as THREE from "three";
import { createCream } from "./cream";
import { createFilm, locate, rim, SCREENS, TOTAL, type Film } from "@/components/journey/film";

/* World units are CSS pixels, with the origin in the middle of the hero. */
const IMG_W = 1080, IMG_H = 2050, POUR = 700, STEP = 6, AXIS = 538, BASE = 1240; // cup sheet, see tools/build-hero.mjs
const TYPES = ["brownie1", "brownie2", "brownie3", "vanilla", "pistachio1", "pistachio2", "kadaif", "crumble", "chocolate"] as const;
type Kind = (typeof TYPES)[number];
type Home = [kind: Kind, x: number, y: number, size: number, z: number, tilt: number, step?: number];

// x, y are parts of the hero, size is a part of min(width, height * 1.5)
const WIDE: Home[] = [
  ["kadaif", .052, .29, .115, 60, .3], ["brownie1", .075, .60, .118, 130, -.2], ["pistachio2", .036, .82, .062, 170, .5],
  ["pistachio1", .468, .115, .062, 90, -.6], ["brownie3", .535, .245, .112, 40, .25], ["vanilla", .575, .85, .104, 90, 0],
  ["crumble", .598, .135, .078, 20, 0], ["pistachio2", .645, .27, .046, 90, 1.1], ["chocolate", .452, .505, .082, 110, .35],
  ["pistachio1", .415, .925, .052, 190, .9], ["pistachio1", .988, .585, .056, 120, .2],
  ["brownie2", .675, .955, .066, 60, -.2], ["pistachio2", .185, .17, .044, 30, 2.2],
];
// small laptops and tablets lying down: no room beside the cup or the link
const MID = WIDE.filter(([k]) => k !== "chocolate" && k !== "vanilla" && k !== "brownie3");
const TALL: Home[] = [
  ["kadaif", .11, .17, .19, 60, .3], ["brownie1", .09, .315, .175, 90, -.2], ["pistachio1", .055, .245, .075, 60, -.6],
  ["brownie3", .915, .195, .165, 50, .25], ["vanilla", .895, .285, .15, 70, 0],
  ["chocolate", .085, .425, .12, 80, .35], ["pistachio2", .20, .098, .075, 40, 2],
];

// the journey: what floats around the glass on every layer. On 0 and odd layers the words sit right-high and left-low, on the others both stand mid-height.
const JOURNEY: Home[] = [
  ["kadaif", .15, .16, .115, 80, .3, 0], ["brownie3", .85, .60, .11, 120, .2, 0], ["pistachio1", .275, .13, .055, 160, -.5, 0], ["chocolate", .73, .48, .065, 60, .3, 0], ["pistachio2", .93, .74, .055, 40, 1, 0],
  ["brownie1", .15, .27, .145, 110, -.2, 1], ["brownie2", .79, .62, .115, 150, -.1, 1], ["brownie3", .275, .10, .07, 40, .4, 1], ["crumble", .93, .50, .075, 30, 0, 1],
  ["chocolate", .83, .16, .115, 120, .35, 2], ["chocolate", .10, .12, .075, 70, -.4, 2], ["chocolate", .93, .28, .05, 40, 1, 2],
  ["kadaif", .16, .26, .135, 130, .3, 3], ["kadaif", .79, .62, .10, 90, -.5, 3], ["kadaif", .285, .12, .06, 40, 1.2, 3], ["pistachio1", .92, .50, .05, 60, .6, 3],
  ["pistachio1", .15, .19, .105, 150, -.5, 4], ["pistachio2", .27, .30, .055, 60, .4, 4], ["pistachio1", .80, .82, .065, 110, .9, 4],
  ["vanilla", .15, .27, .15, 130, 0, 5], ["vanilla", .80, .63, .105, 70, .2, 5],
  ["pistachio2", .77, .17, .06, 120, .5, 6], ["crumble", .88, .20, .11, 60, 0, 6], ["pistachio1", .10, .17, .075, 90, -.7, 6], ["chocolate", .22, .24, .065, 50, .5, 6],
  ["pistachio2", .16, .30, .05, 90, .6, 7],
  ["chocolate", .12, .16, .10, 120, .35, 8], ["kadaif", .055, .34, .06, 80, .2, 8], ["pistachio1", .79, .80, .055, 60, .8, 8],
  ["brownie1", .15, .27, .12, 100, -.2, 9], ["pistachio1", .80, .60, .06, 90, .4, 9], ["kadaif", .88, .72, .08, 60, 0, 9],
];
// the finished cup: these burst out of it and stay around it. Step 10.
const DONE = 10;
const READY: Home[] = [
  ["brownie1", .075, .49, .15, 110, -.2, DONE], ["kadaif", .195, .41, .11, 60, .3, DONE], ["vanilla", .17, .65, .12, 130, 0, DONE], ["pistachio1", .05, .70, .07, 150, -.5, DONE],
  ["crumble", .285, .415, .07, 20, 0, DONE], ["chocolate", .745, .69, .10, 110, .35, DONE], ["pistachio2", .93, .715, .055, 80, .6, DONE], ["brownie3", .845, .70, .085, 60, .3, DONE],
];
const READY_TALL: Home[] = [
  ["brownie1", .095, .33, .19, 110, -.2, DONE], ["kadaif", .12, .15, .17, 60, .3, DONE], ["vanilla", .90, .29, .17, 110, 0, DONE], ["pistachio1", .07, .225, .08, 150, -.5, DONE],
  ["crumble", .62, .07, .12, 20, 0, DONE], ["chocolate", .92, .40, .13, 90, .35, DONE],
];
const JOURNEY_TALL: Home[] = JOURNEY.filter((h, i, all) => all.filter((o) => o[6] === h[6]).indexOf(h) < 2)
  .map(([k, x, , size, z, t, s], i) => [k, x < .5 ? .095 : .905, (x < .5 ? .15 : .30) + (i % 3) * .035, size * 1.35, z, t, s]);

const LIGHT = /* glsl */ `
vec3 relight(vec3 c, vec3 n, vec3 n0){
  vec3 L = normalize(vec3(-.45, .65, .7));
  float a = .52 + .48 * max(dot(n, L), 0.), b = .52 + .48 * max(dot(n0, L), 0.);
  return c * clamp(a / b, .72, 1.16);
}`;

const cupVert = /* glsl */ `
uniform float uJelly; varying vec2 vUv; varying vec3 vN, vN0, vP;
void main(){ vUv = uv; vN0 = normal; vec3 p = position; float k = clamp(p.y / 1200., 0., 1.2);
  p.x += uJelly * k * k * 60.; vP = position;
  vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`;
const cupFrag = /* glsl */ `
precision highp float; uniform sampler2D uMap; uniform float uTime, uFade; uniform vec2 uPointer; varying vec2 vUv; varying vec3 vN, vN0, vP;
${LIGHT}
// no sine here: neighbouring cells came out slightly different and cut the pour into slices
float h1(vec2 p){ p = mod(p, 289.); vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
void main(){
  float iy = 1240. - vP.y, ix = vP.x + 538.;              // back to picture coordinates
  float pour = (1. - smoothstep(110., 230., iy)) * step(270., ix) * step(ix, 510.);
  float run = smoothstep(560., 700., iy) * (1. - smoothstep(1150., 1200., iy)) * smoothstep(24., 8., abs(ix - 352.));
  vec2 uv = vUv;
  uv.x += pour * (ns(vec2(iy * .012 - uTime * 3.4, 3.)) - .5) * .004;
  vec4 t = texture2D(uMap, uv); float al = clamp((t.a - .5) / max(fwidth(t.a), 1e-4) + .5, 0., 1.); if (al < .02) discard;
  vec3 n = normalize(vN), n0 = normalize(vN0);
  vec3 c = relight(t.rgb, n, n0);
  float flow = ns(vec2(ix * .045, iy * .006 - uTime * 2.2)) * .6 + ns(vec2(ix * .10, iy * .009 - uTime * 3.1)) * .4;
  c *= 1. + (pour + run * .8) * (flow - .5) * .75;
  c += pour * smoothstep(.70, .95, flow) * vec3(.16, .075, .04);
  float glass = smoothstep(540., 800., iy) * (1. - smoothstep(1225., 1250., iy)) * smoothstep(352., 300., abs(vP.x));
  vec3 r = reflect(vec3(0., 0., -1.), n);
  vec3 g = normalize(vec3(vP.x / 300., .12, sqrt(max(.02, 1. - pow(vP.x / 300., 2.))))); g = normalize(vec3(n.x - n0.x + g.x, g.y, g.z)); // smooth glass, not the relief
  float box = smoothstep(.09, .0, abs(g.x + .84)) + .7 * smoothstep(.07, .0, abs(g.x - .80));
  c += glass * box * vec3(.055, .034, .018);
  float hot = pow(max(dot(n, normalize(vec3(uPointer * vec2(.9, .7), .8))), 0.), 60.);
  c += hot * c * .8;
  c *= mix(.5, 1., step(0., n0.z));                       // the far side sits in its own shade
  float rim = pow(1. - max(n.z, 0.), 3.);
  c = mix(c, c * 1.15 + vec3(.05, .035, .01), rim * .6);
  gl_FragColor = vec4(c, al * uFade);
  #include <colorspace_fragment>
}`;

const bitVert = /* glsl */ `
varying vec2 vUv; varying vec3 vN, vN0;
void main(){ vUv = uv; vN0 = normal; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const bitFrag = /* glsl */ `
precision highp float; uniform sampler2D uMap; varying vec2 vUv; varying vec3 vN, vN0;
${LIGHT}
void main(){ vec4 t = texture2D(uMap, vUv); float al = clamp((t.a - .5) / max(fwidth(t.a), 1e-4) + .5, 0., 1.); if (al < .02) discard;
  vec3 n = normalize(vN); vec3 c = relight(t.rgb, n, normalize(vN0));
  c += pow(1. - max(n.z, 0.), 3.) * vec3(.05, .04, .015);
  gl_FragColor = vec4(c, al);
  #include <colorspace_fragment>
}`;
const dropVert = /* glsl */ `
varying vec3 vN, vC; attribute vec3 tint;
void main(){ vC = tint; vN = normalize(mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`;
const dropFrag = /* glsl */ `
precision highp float; varying vec3 vN, vC;
void main(){ vec3 n = normalize(vN); float d = .62 + .5 * max(dot(n, normalize(vec3(-.45, .65, .7))), 0.);
  float s = pow(max(dot(n, normalize(vec3(-.3, .5, .85))), 0.), 40.);
  gl_FragColor = vec4(vC * d + s * .7, 1.);
  #include <colorspace_fragment>
}`;

// soft edges keep the page colour behind them instead of a bright fringe
const EDGE = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor } as const;
const LAP = 7; // the skins cross each other at the rim, so no gap opens when the object turns

/** Two skins, front and mirrored back, from one height grid. */
function relief(h: Int16Array, m: Uint8Array, gw: number, gh: number, step: number, mid: Int16Array | null, at: (i: number, j: number) => [number, number], uvAt: (i: number, j: number) => [number, number], back: number) {
  const n = gw * gh, pos = new Float32Array(n * 6), nor = new Float32Array(n * 6), uv = new Float32Array(n * 4), idx: number[] = [];
  const z = (i: number, j: number) => h[Math.min(gh - 1, Math.max(0, j)) * gw + Math.min(gw - 1, Math.max(0, i))] / 32;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i, [x, y] = at(i, j), [u, v] = uvAt(i, j), d = z(i, j), c = mid ? mid[k] / 32 : 0;
    let nx = -(z(i + 1, j) - z(i - 1, j)) / (2 * step), ny = (z(i, j + 1) - z(i, j - 1)) / (2 * step);
    const l = Math.hypot(nx, ny, 1); nx /= l; ny /= l; const nz = 1 / l;
    pos.set([x, y, c + d - LAP], k * 3); nor.set([nx, ny, nz], k * 3); uv.set([u, v], k * 2);
    pos.set([x, y, c + LAP - d * back], (n + k) * 3); nor.set([nx, ny, -nz], (n + k) * 3); uv.set([u, v], (n + k) * 2);
    if (i < gw - 1 && j < gh - 1 && m[k] | m[k + 1] | m[k + gw] | m[k + gw + 1]) {
      const a = k, b = k + 1, c = k + gw, e = k + gw + 1;
      idx.push(a, c, b, b, c, e, n + a, n + b, n + c, n + b, n + e, n + c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

type Bit = {
  kind: Kind; mesh: THREE.Mesh; r: number; home: THREE.Vector3; p: THREE.Vector3; v: THREE.Vector3; w: THREE.Vector3; tilt: number; seed: number;
  state: "free" | "held" | "dive" | "gone"; t: number; from: THREE.Vector3; loose: number; step: number; to: THREE.Vector3; on: boolean; k: number;
};

export type WorldScene = { setPaused(p: boolean): void; point(id: string | null): void; dispose(): void; enter(): void };

export async function createWorld(o: { root: HTMLElement; hero: HTMLElement; journey: HTMLElement; slot: HTMLElement; bigSlot: HTMLElement; scene: HTMLCanvasElement; cream: HTMLCanvasElement; film: HTMLCanvasElement; glow: HTMLCanvasElement; reduced: boolean; onStep(i: number): void; onFilmError(): void }): Promise<WorldScene> {
  const { root, slot, reduced } = o, stage = o.scene.parentElement!;
  const load = (u: string) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); });
  const tex = (u: string) => new THREE.TextureLoader().loadAsync(u);
  const [cupBin, bitBin, cupTex, bitTex] = await Promise.all([load(asset("/hero/cup.bin")), load(asset("/hero/bits.bin")), tex(asset("/hero/cup.webp")), tex(asset("/hero/bits.webp"))]);

  const renderer = new THREE.WebGLRenderer({ canvas: o.scene, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0); renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production"; // the check holds up the start
  const cream = createCream(o.cream);
  for (const t of [cupTex, bitTex]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); }
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 200, 5000);
  const DIST = 2200;

  // the cup
  const gw = IMG_W / STEP + 1, gh = Math.floor(IMG_H / STEP) + 1;
  const cupGeo = relief(new Int16Array(cupBin, 0, gw * gh), new Uint8Array(cupBin, gw * gh * 4, gw * gh), gw, gh, STEP, new Int16Array(cupBin, gw * gh * 2, gw * gh),
    (i, j) => [i * STEP - AXIS, BASE + POUR - j * STEP], (i, j) => [(i * STEP) / IMG_W, 1 - (j * STEP) / IMG_H], .8);
  const cupMat = new THREE.ShaderMaterial({ vertexShader: cupVert, fragmentShader: cupFrag, side: THREE.DoubleSide, alphaToCoverage: true, ...EDGE, uniforms: { uMap: { value: cupTex }, uTime: { value: 0 }, uJelly: { value: 0 }, uPointer: { value: new THREE.Vector2() }, uFade: { value: 1 } } });
  const cup = new THREE.Mesh(cupGeo, cupMat); cup.frustumCulled = false; scene.add(cup);

  // the ingredients
  const G = 49, block = G * G * 3 + ((G * G) % 2);
  const bitMat = new THREE.ShaderMaterial({ vertexShader: bitVert, fragmentShader: bitFrag, side: THREE.DoubleSide, alphaToCoverage: true, ...EDGE, uniforms: { uMap: { value: bitTex } } });
  const geos = Object.fromEntries(TYPES.map((k, n) => {
    const h = new Int16Array(bitBin.slice(n * block, n * block + G * G * 2)), m = new Uint8Array(bitBin, n * block + G * G * 2, G * G);
    const s = 512 / (G - 1);
    return [k, relief(h, m, G, G, s, null, (i, j) => [i * s - 256, 256 - j * s], (i, j) => [((n % 3) + i / (G - 1)) / 3, 1 - (Math.floor(n / 3) + j / (G - 1)) / 3], 1)];
  })) as Record<Kind, THREE.BufferGeometry>;
  let bits: Bit[] = [];

  // chocolate drops for the splash
  const DROPS = 44, dropGeo = new THREE.SphereGeometry(1, 14, 10), tint = new Float32Array(DROPS * 3);
  const brown = new THREE.Color("#8A3F22"), creamCol = new THREE.Color("#FFF4D6"), pist = new THREE.Color("#8E9B2A");
  for (let i = 0; i < DROPS; i++) (i % 7 === 0 ? creamCol : i % 15 === 4 ? pist : brown).toArray(tint, i * 3);
  dropGeo.setAttribute("tint", new THREE.InstancedBufferAttribute(tint, 3));
  const dropMat = new THREE.ShaderMaterial({ vertexShader: dropVert, fragmentShader: dropFrag });
  const drops = new THREE.InstancedMesh(dropGeo, dropMat, DROPS); drops.frustumCulled = false; scene.add(drops);
  const dp = Array.from({ length: DROPS }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: 0, life: 0 }));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3();

  let homeS = 1, filmS = 1, fw = 1, fh = 1, filmX = 0, filmY = 0, heroH = 1, journeyRun = 1, pinH = 1, endRun = 1, readyS = 1;
  let W = 1, H = 1, S = 1, wide = true, list = WIDE;
  const cupAt = new THREE.Vector3(), homeAt = new THREE.Vector3(), filmAt = new THREE.Vector3(), readyAt = new THREE.Vector3(), shadow = new THREE.Vector4(), center = new THREE.Vector2();
  const blobs = Array.from({ length: 18 }, () => new THREE.Vector4());
  const imgY = (y: number) => cupAt.y + (BASE - y) * S;   // picture row -> world

  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight; if (w < 2 || h < 2) return;
    const before = list; W = w; H = h; wide = w >= 900;
    const small = w < 900;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2)); renderer.setSize(w, h, false); cream.resize(w, h);
    camera.aspect = w / h; camera.fov = (2 * Math.atan(h / 2 / DIST) * 180) / Math.PI; camera.position.set(0, 0, DIST); camera.updateProjectionMatrix();
    const rr = root.getBoundingClientRect(), sr = slot.getBoundingClientRect();
    homeS = sr.width / IMG_W; const S = homeS;
    const x = sr.left - rr.left + AXIS * S, y = sr.top - rr.top + BASE * S;
    homeAt.set(x - w / 2, h / 2 - y, 0);
    fw = o.film.offsetWidth; fh = o.film.offsetHeight; filmS = fw / IMG_W; filmX = (w - fw) / 2; filmY = o.film.offsetTop;
    filmAt.set(filmX + AXIS * filmS - w / 2, h / 2 - (filmY + BASE * filmS), 0);
    heroH = o.hero.offsetHeight; pinH = (o.journey.firstElementChild as HTMLElement).offsetHeight; journeyRun = Math.max(1, o.journey.offsetHeight - pinH);
    // the finished cup is measured from the bottom of the world: that is where the stage comes to rest
    const br = o.bigSlot.getBoundingClientRect(); readyS = br.width / IMG_W; endRun = Math.max(1, rr.height - h - heroH - journeyRun);
    readyAt.set(br.left - rr.left + AXIS * readyS - w / 2, h / 2 - (h - (rr.bottom - br.top) + BASE * readyS), 0);
    center.set((x / w) * (w / h), 1 - (sr.top - rr.top + 760 * S) / h);
    list = !wide ? TALL : w < 1180 ? MID : WIDE; const unit = Math.min(w, h * (wide ? 1.5 : .75));
    if (!bits.length || before !== list) {
      bits.forEach((b) => scene.remove(b.mesh));
      bits = [...list, ...(reduced ? [] : extra())].map(([kind, , , , , tilt, st = -1], i) => {
        const mesh = new THREE.Mesh(geos[kind], bitMat); scene.add(mesh);
        return { kind, mesh, r: 1, home: new THREE.Vector3(), p: new THREE.Vector3(), v: new THREE.Vector3(), w: new THREE.Vector3(), tilt, seed: i * 1.7, state: "free", t: 0, from: new THREE.Vector3(), loose: 0, step: st, to: new THREE.Vector3(), on: st < 0, k: 1 } as Bit;
      });
      bits.forEach((b) => b.p.set(NaN, 0, 0));
    }
    const all = [...list, ...(reduced ? [] : extra())];
    bits.forEach((b, i) => {
      const [, hx, hy, size, z] = all[i];
      b.r = (size * unit) / 2; b.mesh.scale.setScalar((size * unit) / 488);
      b.home.set((hx - .5) * w, (.5 - hy) * h, z);
      if (Number.isNaN(b.p.x)) { b.p.copy(b.home); if (b.step >= 0) b.p.copy(away(b)); }
    });
  }

  const extra = () => (list === TALL ? [...JOURNEY_TALL, ...READY_TALL] : [...JOURNEY, ...READY]);
  const A = new THREE.Vector3();
  /** Where a piece waits when it is not its turn: outside the screen, on its own side. */
  function away(b: Bit) { const side = b.home.x < 0 ? -1 : 1; return A.set(side * (W / 2 + b.r * 2.2), b.home.y + (b.step < flow.step ? .3 : -.3) * H, b.home.z); }

  // ---- scroll: k takes the cup from the hero to the film, then the film runs
  const flow = { k: 0, ks: 0, at: 0, ats: 0, r: 0, rs: 0, ck: 0, cr: 0, step: 0, time: 0, flood: -1, dawn: -1 };
  let served = false, pointed: string | null = null;
  const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  let allAsked = false, entered = 0;
  let film: Film | null = null, filmOn = false, shownStep = -1;
  if (!reduced) {
    film = createFilm(o.film, o.glow, matchMedia("(max-width: 899px)").matches);
    film.first.then(() => { filmOn = true; }, () => { film?.dispose(); film = null; o.onFilmError(); layout(); });
  }
  const level = root.querySelector<SVGRectElement>(".level");
  function readScroll(dt: number) {
    if (reduced || !film) { flow.flood = -1; return; }
    const s = -root.getBoundingClientRect().top;
    flow.k = Math.min(1, Math.max(0, s / heroH)); flow.at = Math.min(1, Math.max(0, (s - heroH) / journeyRun)) * TOTAL;
    const past = s - heroH - journeyRun; flow.r = Math.min(1, Math.max(0, past / endRun));
    if (!allAsked && entered && (s > 40 || performance.now() - entered > 2500)) { allAsked = true; film.load(!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData); }
    if (Math.abs(flow.k - flow.ks) + Math.abs(flow.at - flow.ats) + Math.abs(flow.r - flow.rs) > 1.3) { // a jump (link, End key): land there at once
      flow.ks = flow.k; flow.ats = flow.at; flow.rs = flow.r; const st = locate(flow.ats).step;
      for (const b of bits) if (b.state === "free" && b.step !== st && !(b.step < 0 && flow.k < .4)) { flow.step = st; b.p.copy(away(b)); b.v.set(0, 0, 0); }
    }
    const q = 1 - Math.exp(-dt * 11);
    // one after the other: the film waits for the cup to land, and the cup waits for the film to rewind
    const k = flow.ats > .01 ? 1 : flow.k, at = flow.rs > .02 ? TOTAL : flow.ks > .995 ? flow.at : 0;
    if (flow.r > .1) flow.ats = TOTAL; // the last pour is over by the time the light comes back
    if (flow.at < TOTAL - .3) flow.rs = 0;
    const r = flow.ats > TOTAL - .01 ? flow.r : 0; flow.rs += (r - flow.rs) * q; if (Math.abs(r - flow.rs) < .0008) flow.rs = r;
    flow.ks += (k - flow.ks) * q; if (Math.abs(k - flow.ks) < .0008) flow.ks = k;
    flow.ats += (at - flow.ats) * q; if (Math.abs(at - flow.ats) < .0008) flow.ats = at;
    if (flow.k < .9) flow.ats = 0;
    const seen = Math.min(flow.ks, flow.k + .15), gone = Math.max(flow.rs, flow.r - .12); // on a fast way back up the film never stays over the light cream
    flow.ck = smooth(.04, .86, flow.ks);
    flow.flood = s / H - .05 + .16 * smooth(.8, 1, flow.k);
    flow.cr = smooth(.1, .92, flow.rs); const pr = past / pinH; flow.dawn = past <= 0 ? -1 : pr * 1.02 - .03 + .11 * smooth(.92, 1, pr);
    if (!served && flow.rs > .72) serve(); else if (served && flow.rs < .45) served = false;
    const l = locate(flow.ats); flow.step = l.step; flow.time = l.time; film.seek(l.frame, Math.abs(flow.at - flow.ats) > .012);
    if (l.step !== shownStep) { shownStep = l.step; o.onStep(l.step); }
    const show = filmOn ? smooth(.84, .95, seen) * (1 - smooth(.035, .1, gone)) : 0;
    o.film.style.opacity = String(show); o.glow.style.opacity = String(show * .5);
    cup.visible = seen < .995 || gone > 0 || !filmOn; cupMat.uniforms.uFade.value = filmOn ? Math.max(1 - smooth(.95, .995, seen), smooth(0, .035, gone)) : 1;
    if (W < 900) o.hero.style.setProperty("--gone", String(smooth(.12, .42, flow.k)));
    level?.setAttribute("y", String(48 - 48 * Math.max(0, (flow.ats - SCREENS[0]) / (TOTAL - SCREENS[0]))));
  }
  /** The open top of the glass, wherever it is now. */
  const mouth = { x: 0, y: 0, rx: 1, ry: 1, s: 1 };
  function readMouth() {
    if (flow.ks > .95 && flow.rs < .1) { const r = rim(flow.time); mouth.x = filmX + fw / 2 - W / 2; mouth.y = H / 2 - (filmY + Math.max(.09, r.y) * fh); mouth.rx = r.half * fw * .95; mouth.ry = .16 * fh; mouth.s = filmS; }
    else { mouth.x = cupAt.x; mouth.y = cupAt.y + (BASE - 230) * S; mouth.rx = 330 * S; mouth.ry = 230 * S; mouth.s = S; }
  }

  // ---- hands
  const ptr = { x: 0, y: 0, vx: 0, vy: 0, in: false, t: 0 };
  let held: Bit | null = null, spinning = false, yaw = 0, yawV = 0, pitch = 0, pitchV = 0, grabYaw = 0, grabX = 0, grabPitch = 0, grabY = 0;
  let squash = 0, squashV = 0, jelly = 0, jellyV = 0, moveAge = 9;
  const toWorld = (e: { clientX: number; clientY: number }) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left - W / 2, y: H / 2 - (e.clientY - r.top) }; };
  const pick = (x: number, y: number, slack: number) => {
    let best: Bit | null = null;
    for (const b of bits) { if (b.state !== "free" || !b.on) continue; const k = DIST / (DIST - b.p.z); if (Math.hypot(b.p.x * k - x, b.p.y * k - y) < b.r * .92 + slack && (!best || b.p.z > best.p.z)) best = b; }
    return best;
  };
  const onCup = (x: number, y: number) => { if (flow.ks > .3 && flow.rs < .8) return false; const iy = BASE - (y - cupAt.y) / S, ix = (x - cupAt.x) / S; return iy > 20 && iy < 1270 && Math.abs(ix) < (iy < 430 ? 420 : 370 - (iy - 430) * .16); };
  const overMouth = (b: Bit) => { const dx = (b.p.x - mouth.x) / mouth.rx, dy = (b.p.y - mouth.y) / mouth.ry; return dx * dx + dy * dy < 1; };
  const control = (t: EventTarget | null) => t instanceof Element && !!t.closest("a,button,[data-solid]");

  const down = (e: PointerEvent) => {
    if (control(e.target) || (e.pointerType === "mouse" && e.button !== 0)) return;
    const { x, y } = toWorld(e); ptr.x = x; ptr.y = y; ptr.in = true;
    const b = pick(x, y, e.pointerType === "touch" ? 12 : 4);
    if (b) { held = b; b.state = "held"; b.loose = 0; }
    else if (onCup(x, y)) { spinning = true; grabYaw = yaw; grabPitch = pitch; grabX = x; grabY = y; }
    else return;
    root.setPointerCapture(e.pointerId); root.dataset.grab = "on"; root.dataset.touched = "yes";
    if (reduced) kick();
  };
  const move = (e: PointerEvent) => {
    const { x, y } = toWorld(e), now = performance.now(), dt = Math.max(8, now - ptr.t) / 1000;
    ptr.vx += ((x - ptr.x) / dt - ptr.vx) * .5; ptr.vy += ((y - ptr.y) / dt - ptr.vy) * .5; ptr.x = x; ptr.y = y; ptr.t = now; ptr.in = true; moveAge = 0;
    if (spinning) {
      const lim = (a: number, m: number) => m * Math.tanh(a / m);
      yaw = lim(grabYaw + (x - grabX) * .0062, .54); yawV = ptr.vx * .0062;
      if (e.pointerType === "mouse") { pitch = lim(grabPitch - (y - grabY) * .002, .2); pitchV = 0; }
    }
    cream.stir(x + W / 2, H / 2 - y, !reduced && !held && !spinning);
    if (e.pointerType === "mouse" && !held && !spinning) root.dataset.grab = control(e.target) ? "" : pick(x, y, 4) || onCup(x, y) ? "can" : "";
    if (reduced && (held || spinning)) kick();
  };
  const up = () => {
    if (held) {
      const b = held; held = null; b.state = "free"; b.loose = 1.5;
      if (performance.now() - ptr.t > 90) ptr.vx = ptr.vy = 0;
      b.v.set(THREE.MathUtils.clamp(ptr.vx, -2600, 2600), THREE.MathUtils.clamp(ptr.vy, -2600, 2600), 0);
      b.w.set(-ptr.vy * .004, ptr.vx * .004, -ptr.vx * .002);
      if (overMouth(b)) dive(b);
    }
    if (spinning) { spinning = false; yawV = THREE.MathUtils.clamp(yawV, -9, 9); }
    if (root.dataset.grab === "on") root.dataset.grab = "";
    if (reduced) kick();
  };
  const leave = () => { ptr.in = false; cream.stir(0, 0, false); };
  const touch = (e: TouchEvent) => { if (control(e.target)) return; const { x, y } = toWorld(e.touches[0]); if (pick(x, y, 12)) e.preventDefault(); };
  root.addEventListener("pointerdown", down); root.addEventListener("pointermove", move);
  root.addEventListener("pointerup", up); root.addEventListener("pointercancel", up); root.addEventListener("pointerleave", leave);
  root.addEventListener("touchstart", touch, { passive: false });

  /** Out of the glass, up, and over to its place. */
  function pop(b: Bit) {
    b.state = "free"; b.loose = 0; b.mesh.visible = true; b.p.set(mouth.x + (Math.random() - .5) * mouth.rx * .7, mouth.y + 40 * mouth.s, 40);
    b.v.set((b.home.x - mouth.x) * 1.1, H * (.9 + Math.random() * .5), 260); b.w.set((Math.random() - .5) * 14, (Math.random() - .5) * 14, (Math.random() - .5) * 9);
  }
  /** The cup lands: a splash, and everything that went into it comes out to say hello. */
  function serve() { served = true; readMouth(); splash(); for (const b of bits) if (b.step === DONE && b.state === "free") pop(b); }
  function dive(b: Bit) { b.state = "dive"; b.t = 0; b.from.copy(b.p); }
  function splash(only?: THREE.Color) {
    for (let i = 0; i < DROPS; i++) (only ?? (i % 7 === 0 ? creamCol : i % 15 === 4 ? pist : brown)).toArray(tint, i * 3); dropGeo.attributes.tint.needsUpdate = true;
    squashV -= 5.2; jellyV += (Math.random() - .5) * 26;
    dp.forEach((d) => {
      const a = Math.random() * Math.PI * 2;
      d.p.set(mouth.x + Math.cos(a) * 130 * mouth.s, mouth.y - 20 * mouth.s, 60 + Math.sin(a) * 200 * mouth.s);
      d.v.set(Math.cos(a) * (180 + Math.random() * 420), 520 + Math.random() * 680, Math.sin(a) * 260).multiplyScalar(Math.max(.7, mouth.s * 1.7));
      d.r = (5 + Math.random() ** 2 * 17) * Math.max(.55, mouth.s * 1.6); d.life = .9 + Math.random() * .6;
    });
  }

  let time = 0, paused = false, visible = true, raf = 0, last = 0;
  const e3 = (t: number) => 1 - Math.pow(1 - t, 3);

  function step(dt: number) {
    time += paused ? 0 : dt; moveAge += dt;
    if (moveAge > .08) { ptr.vx *= .8; ptr.vy *= .8; }
    readMouth();
    // cup: springs home after a spin
    const nx = ptr.in ? ptr.x / (W / 2) : 0, ny = ptr.in ? ptr.y / (H / 2) : 0;
    const wantHeld = held && overMouth(held) ? 1 : 0;
    if (!spinning) {
      const rest = reduced ? 0 : Math.sin(time * .55) * .10 + nx * .12, restP = reduced ? 0 : -ny * .035;
      yawV += (rest - yaw) * 26 * dt - yawV * (paused ? 9 : 3.1) * dt; yaw += yawV * dt; if (Math.abs(yaw) > .58) { yaw = Math.sign(yaw) * .58; yawV *= -.35; }
      pitchV += (restP - pitch) * 40 * dt - pitchV * 7 * dt; pitch += pitchV * dt;
    }
    squashV += (wantHeld * .035 - squash) * 260 * dt - squashV * 9 * dt; squash += squashV * dt;
    jellyV += -jelly * 240 * dt - jellyV * 6 * dt; jelly += jellyV * dt;
    // ingredients
    for (const b of bits) {
      const bob = reduced ? 0 : 1;
      b.on = b.step < 0 ? flow.ks < .42 : b.step === DONE ? served : flow.ks > .8 && b.step === flow.step && flow.rs < .06;
      b.k += ((pointed && b.step === DONE ? (b.kind === pointed ? 1.5 : .8) : 1) - b.k) * (1 - Math.exp(-9 * dt));
      if (!b.on && b.state === "free" && b.loose <= 0 && Math.abs(b.p.x) > W / 2 + b.r * 1.5) { b.mesh.visible = false; if (b.step >= 0) b.p.copy(away(b)); b.v.set(0, 0, 0); continue; }
      if (b.state !== "gone") b.mesh.visible = true;
      if (b.state === "gone") { b.t -= dt; b.mesh.visible = false; if (b.t <= 0 && b.step === DONE) { if (served) pop(b); else { b.state = "free"; b.p.copy(away(b)); } } else if (b.t <= 0) { b.state = "free"; b.mesh.visible = true; b.p.set(b.home.x, H / 2 + b.r * 2, b.home.z); if (b.step >= 0) b.p.copy(away(b)); b.v.set(0, -200, 0); b.w.set(3, 2, 1); } continue; }
      if (b.state === "dive") {
        b.t += dt / .62; const t = Math.min(1, b.t), a = Math.min(1, t / .45), c = Math.max(0, (t - .45) / .55);
        b.p.set(THREE.MathUtils.lerp(b.from.x, mouth.x + 40 * mouth.s, e3(a)), THREE.MathUtils.lerp(b.from.y, mouth.y + 210 * mouth.s, e3(a)) - c * c * 520 * mouth.s, THREE.MathUtils.lerp(b.from.z, -20, e3(a)));
        if (t >= 1) { b.state = "gone"; b.t = 1.1; splash(); }
      } else if (b.state === "held") {
        const k = (DIST - 320) / DIST; V.set(ptr.x * k, ptr.y * k, 320);
        b.v.copy(V).sub(b.p).multiplyScalar(16); b.p.addScaledVector(b.v, Math.min(dt, .05)); b.w.x += (-b.v.y * .004 - b.w.x) * .2; b.w.y += (b.v.x * .004 - b.w.y) * .2;
      } else {
        b.loose = Math.max(0, b.loose - dt);
        const soft = b.loose > 0 ? .12 : 1;
        if (b.on) V.copy(b.home); else V.copy(away(b));
        b.to.copy(V); V.x += Math.sin(time * .6 + b.seed) * 7 * bob; V.y += Math.cos(time * .8 + b.seed * 1.3) * 11 * bob;
        b.v.addScaledVector(V.sub(b.p), 15 * soft * dt); b.v.multiplyScalar(Math.exp(-(b.loose > 0 ? .9 : paused ? 8 : 3.4) * dt));
        if (ptr.in && !held && !spinning && !reduced && moveAge < .3) {
          const dx = b.p.x - ptr.x, dy = b.p.y - ptr.y, d = Math.hypot(dx, dy) || 1, reach = b.r + 70;
          const speed = Math.hypot(ptr.vx, ptr.vy);
          if (d < reach && speed > 260) { const f = (1 - d / reach) * Math.min(speed, 1800) * 2.4 * dt; b.v.x += (dx / d) * f + ptr.vx * dt * .5; b.v.y += (dy / d) * f + ptr.vy * dt * .5; b.w.x -= ptr.vy * dt * .012; b.w.y += ptr.vx * dt * .012; }
        }
        for (const c of bits) if (c !== b && c.on && b.on && c.state !== "gone" && c.state !== "dive") {
          const dx = b.p.x - c.p.x, dy = b.p.y - c.p.y, d = Math.hypot(dx, dy) || 1, lim = (b.r + c.r) * .8;
          if (d < lim) { const f = ((lim - d) / lim) * 1500 * dt; b.v.x += (dx / d) * f; b.v.y += (dy / d) * f; }
        }
        b.p.addScaledVector(b.v, dt);
        const wx = W / 2 - b.r * .4, wy = H / 2 - b.r * .4;   // bounce off the edges
        if (Math.abs(b.p.x) > wx && b.p.x * b.v.x > 0 && Math.abs(b.to.x) < wx) { b.v.x *= -.55; b.p.x = Math.sign(b.p.x) * wx; }
        if (b.p.y < -wy && b.v.y < 0 && b.to.y > -wy) { b.v.y *= -.55; b.p.y = -wy; }
        if (b.loose > 0 && b.loose < 1.45 && overMouth(b)) dive(b);
      }
      // tumble, then drift back to a flattering angle
      const m = b.mesh, e = m.rotation;
      e.x += b.w.x * dt; e.y += b.w.y * dt; e.z += b.w.z * dt; b.w.multiplyScalar(Math.exp((paused ? -6 : -2.2) * dt));
      if (b.state === "free") {
        const near = (v: number, to: number) => to + Math.PI * 2 * Math.round((v - to) / (Math.PI * 2)), q = 1 - Math.exp((paused ? -5 : -1.6) * dt); // after "pause" everything settles quickly
        const tx = Math.sin(time * .5 + b.seed) * .35 * bob, ty = Math.cos(time * .42 + b.seed * 2.1) * .55 * bob, tz = b.tilt + Math.sin(time * .3 + b.seed) * .18 * bob;
        e.x += (near(e.x, tx) - e.x) * q; e.y += (near(e.y, ty) - e.y) * q; e.z += (near(e.z, tz) - e.z) * q;
      }
    }
    for (const d of dp) if (d.life > 0) { d.life -= dt; d.v.y -= 2300 * dt; d.p.addScaledVector(d.v, dt); }
  }

  function draw() {
    const show = entered ? e3(Math.min(1, (performance.now() - entered) / 1300)) : reduced ? 1 : 0;
    const a = flow.ck, z = flow.cr, c = a * (1 - z); // a: from the hero to the film, z: from the film to the finished cup
    S = homeS * Math.pow(filmS / homeS, a); cupAt.lerpVectors(homeAt, filmAt, a); cupAt.y += Math.sin(a * Math.PI) * 26 * homeS;
    if (z > 0) { S *= Math.pow(readyS / filmS, z); cupAt.lerp(readyAt, z); }
    const sx = cupAt.x + W / 2, sy = cupAt.y + H / 2; shadow.set(sx + 26 * S, sy - 6 * S, 520 * S, 105 * S);
    cup.scale.set(S * (1 - squash * .5), S * (1 + squash), S * (1 - squash * .5) * (1 - c * .97)); // flat as the picture when it lands on the film
    cup.position.set(cupAt.x, cupAt.y, 0); cup.rotation.set(pitch * (1 - c), yaw * (1 - c) + (z > 0 ? -Math.sin(z * Math.PI) * .34 : Math.sin(c * Math.PI) * .22), 0);
    cupMat.uniforms.uTime.value = time; cupMat.uniforms.uJelly.value = jelly * .5 - yawV * .12;
    cupMat.uniforms.uPointer.value.set(ptr.in ? (ptr.x - cupAt.x) / (W * .3) : -.5, ptr.in ? (ptr.y - imgY(700)) / (H * .5) : .6);
    let shade = 0; for (const v of blobs) v.set(0, 0, 0, 0);
    bits.forEach((b, i) => {
      if (!b.mesh.visible) return;
      // on entry everything bursts out of the cup
      const k = b.state === "free" && b.step < 0 ? e3(THREE.MathUtils.clamp(show * 1.5 - i * .035, 0, 1)) : 1;
      b.mesh.position.set(THREE.MathUtils.lerp(cupAt.x, b.p.x, k), THREE.MathUtils.lerp(imgY(300), b.p.y, k) + Math.sin(k * Math.PI) * 90, THREE.MathUtils.lerp(-40, b.p.z, k));
      if (b.step === DONE) b.mesh.scale.setScalar((b.r * b.k * 2) / 488);
      const lift = b.mesh.position.z, off = b.state === "gone" || b.state === "dive";
      if (shade < 18) blobs[shade++].set(b.mesh.position.x + W / 2 + 14 + lift * .16, b.mesh.position.y + H / 2 - 20 - lift * .26, off ? 0 : b.r * (1 + lift * .0008) * k, .62 - lift * .0011);
    });
    dp.forEach((d, i) => {
      if (d.life <= 0) M.makeScale(0, 0, 0);
      else { const sp = d.v.length(), r = d.r * Math.min(1, d.life * 3), l = 1 + Math.min(.9, sp / 1400); Q.setFromUnitVectors(UP, D.copy(d.v).normalize()); M.compose(d.p, Q, V.set(r / Math.sqrt(l), r * l, r / Math.sqrt(l))); }
      drops.setMatrixAt(i, M);
    });
    drops.instanceMatrix.needsUpdate = true;
    cream.frame(time, blobs, shadow, center, flow.flood, flow.dawn, Math.max(1 - smooth(.8, .95, flow.ks), smooth(.6, 1, flow.rs)));
    renderer.render(scene, camera);
  }

  function loop(now: number) {
    raf = 0; const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    readScroll(dt);
    const n = Math.max(1, Math.ceil(dt / .017)); for (let i = 0; i < n; i++) step(dt / n);
    draw();
    const busy = held || spinning || bits.some((b) => b.state !== "free" || b.v.lengthSq() > 4) || Math.abs(yawV) > .01 || dp.some((d) => d.life > 0);
    if (visible && (!reduced || busy)) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(loop); } }

  layout();
  if (film) await Promise.race([film.first.catch(() => {}), new Promise((r) => setTimeout(r, 2500))]);
  await Promise.all([renderer.compileAsync(scene, camera)]);
  draw(); kick();
  const ro = new ResizeObserver(() => { layout(); draw(); }); ro.observe(stage); ro.observe(slot); ro.observe(o.film); ro.observe(o.bigSlot); ro.observe(root);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); else { cancelAnimationFrame(raf); raf = 0; } }); io.observe(root);
  if (process.env.NODE_ENV !== "production") (window as unknown as Record<string, unknown>).__hero = {
    get bits() { return bits; }, get yaw() { return yaw; }, flow, mouth, step, readScroll, info: renderer.info, cupAt, get S() { return S; }, mouthY: () => mouth.y,
    run(sec: number) { for (let t = 0; t < sec; t += 1 / 60) step(1 / 60); draw(); }, // lets tests advance without real time
    enterNow() { entered = performance.now() - 5000; draw(); },
  };

  return {
    enter() { if (!entered) { entered = performance.now(); if (!reduced) squashV -= 3; film?.load(false); kick(); } },
    setPaused(p) { paused = p; },
    point(id) {
      if (id === pointed || !served) return; pointed = id; if (!id) return;
      if (id === "pour") splash(brown); else if (id === "cream") splash(creamCol);
      else for (const b of bits) if (b.step === DONE && b.kind === id && b.state === "free") { b.v.y += H * .55; b.w.set((Math.random() - .5) * 9, 9, 0); }
      kick();
    },
    dispose() {
      film?.dispose(); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      root.removeEventListener("pointerdown", down); root.removeEventListener("pointermove", move); root.removeEventListener("pointerup", up);
      root.removeEventListener("pointercancel", up); root.removeEventListener("pointerleave", leave); root.removeEventListener("touchstart", touch);
      Object.values(geos).forEach((g) => g.dispose()); cupGeo.dispose(); dropGeo.dispose(); [cupMat, bitMat, dropMat].forEach((m) => m.dispose()); cupTex.dispose(); bitTex.dispose(); cream.dispose(); renderer.dispose();
    },
  };
}
