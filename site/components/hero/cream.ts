import * as THREE from "three";

/** The counter of pistachio cream behind the hero. The pointer ploughs it like a spoon, and it slowly settles. */
const vert = /* glsl */ `varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const simFrag = /* glsl */ `
precision highp float; varying vec2 v;
uniform sampler2D uPrev; uniform vec2 uPx; uniform vec2 uA, uB; uniform float uAspect, uForce, uRadius, uKeep;
void main(){
  float c = texture2D(uPrev, v).r;
  float n = texture2D(uPrev, v + vec2(0., uPx.y)).r + texture2D(uPrev, v - vec2(0., uPx.y)).r
          + texture2D(uPrev, v + vec2(uPx.x, 0.)).r + texture2D(uPrev, v - vec2(uPx.x, 0.)).r;
  float h = mix(c, n * .25, .06) * uKeep;
  vec2 s = vec2(uAspect, 1.); vec2 p = v * s, a = uA * s, b = uB * s, ab = b - a;
  float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0., 1.);
  float d = length(p - a - ab * t) / uRadius;
  float trough = -exp(-d * d * 2.4);
  float ridge = .62 * exp(-pow((d - 1.25) * 2.6, 2.));
  float target = trough + ridge * smoothstep(-.45, -.05, h); // never pile up inside the groove
  float w = uForce * smoothstep(2.1, .4, d);
  h = mix(h, target, w);
  gl_FragColor = vec4(h, 0., 0., 1.);
}`;

/* The slow folds are the costly part and they are soft, so their slope is worked out small and stretched. */
const foldFrag = /* glsl */ `
precision highp float; varying vec2 v; uniform vec2 uRes, uCenter, uE; uniform float uTime;
vec2 grad(vec2 i){ float a = 6.2831853 * fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453); return vec2(cos(a), sin(a)); }
// gradient noise on a turned grid: plain value noise left straight horizontal and vertical creases
float noise(vec2 p){ p = mat2(.819, .574, -.574, .819) * p; vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  vec2 g = fract(p);
  return .5 + .75 * mix(mix(dot(grad(i), g), dot(grad(i+vec2(1,0)), g-vec2(1,0)), f.x), mix(dot(grad(i+vec2(0,1)), g-vec2(0,1)), dot(grad(i+vec2(1,1)), g-vec2(1,1)), f.x), f.y); }
float folds(vec2 p){
  vec2 q = p - uCenter; float r = length(q);
  float a = atan(q.y, q.x);
  float warp = noise(p * 1.7 + uTime * .02) * 1.5 + noise(p * 3.3 - uTime * .015) * .45;
  float s = sin(a * 3. + log(r + .12) * 5.2 + warp * 2.1 - uTime * .05);
  s = 1. - pow(1. - abs(s), 1.6);
  return s * .17 * smoothstep(.05, .55, r);
}
float at(vec2 uv){ return folds(uv * vec2(uRes.x / uRes.y, 1.)); }
void main(){ gl_FragColor = vec4(at(v + vec2(uE.x, 0.)) - at(v - vec2(uE.x, 0.)), at(v + vec2(0., uE.y)) - at(v - vec2(0., uE.y)), 0., 1.); }`;

const drawFrag = /* glsl */ `
precision highp float; varying vec2 v;
uniform sampler2D uH, uFolds; uniform vec2 uE, uPx, uRes; uniform float uTime; uniform vec2 uCenter; uniform vec4 uBlobs[18]; uniform vec4 uCup; uniform float uFlood, uDawn, uShade;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// the chocolate rises from below: how far a point sits under its edge
float edge(vec2 uv, float level){ float x = uv.x * uRes.x / uRes.y; float swell = smoothstep(-.1, .1, level) * smoothstep(1.25, .8, level);
  return level + swell * (.030 * sin(x * 4.6 + uTime * .7) + .016 * sin(x * 11. - uTime * 1.1) + .010 * sin(x * 2.3 - uTime * .4 + 1.7)) - uv.y; }
// an edge that is off the screen costs nothing
float under(vec2 uv){ if (uFlood < -.2) return -1.; if (uFlood > 1.3) return 1.; return edge(uv, uFlood); }
float dawn(vec2 uv){ if (uDawn < -.2) return -1.; return edge(uv + vec2(.37, 0.), uDawn); } // after the journey the pistachio cream rises over it
float height(vec2 uv){ return texture2D(uH, uv).r * .20 + .055 * (1. - exp(-max(under(uv), 0.) * 42.)) + .055 * (1. - exp(-max(dawn(uv), 0.) * 42.)); }
void main(){
  vec2 e = uE, f = texture2D(uFolds, v).rg;
  float hx = height(v + vec2(e.x, 0.)) - height(v - vec2(e.x, 0.)) + f.x;
  float hy = height(v + vec2(0., e.y)) - height(v - vec2(0., e.y)) + f.y;
  vec3 n = normalize(vec3(-hx, -hy, 2. * e.y * 2.6));
  vec3 L = normalize(vec3(-.45, .75, .85));
  float lit = dot(n, L) - L.z;
  vec3 base = vec3(.8627, .8980, .5490);
  vec3 shade = vec3(.765, .815, .405);
  vec3 light = vec3(.945, .960, .735);
  vec3 c = lit > 0. ? mix(base, light, min(lit * 1.7, 1.)) : mix(base, shade, min(-lit * 1.15, 1.));
  float d = under(v), choc = smoothstep(-.6 / uRes.y, .6 / uRes.y, d);
  c *= 1. - .30 * smoothstep(.045, 0., -d) * (1. - choc);
  vec3 dark = lit > 0. ? mix(vec3(.155, .062, .036), vec3(.36, .155, .085), min(lit * 1.5, 1.)) : mix(vec3(.155, .062, .036), vec3(.085, .030, .018), min(-lit * 1.3, 1.));
  float w = dawn(v), lightUp = smoothstep(-.6 / uRes.y, .6 / uRes.y, w);
  dark *= 1. - .45 * smoothstep(.045, 0., -w);
  choc *= 1. - lightUp;
  c = mix(c, dark, choc);
  float gloss = pow(max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.), 38.);
  c += mix(vec3(1., .98, .86) * .10, vec3(1., .80, .62) * .20, choc) * gloss;
  vec2 px = v * uRes;
  float sh = 0.;
  for (int i = 0; i < 18; i++) { vec4 b = uBlobs[i]; if (b.z <= 0.) continue;
    float d = length((px - b.xy) / b.z); sh = max(sh, (1. - smoothstep(.25, 1.25, d)) * b.w); }
  vec2 cq = (px - uCup.xy) / uCup.zw;
  sh = max(sh, (1. - smoothstep(.2, 1.05, length(cq))) * .62 * uShade);
  c = mix(c, mix(vec3(.36, .33, .10), vec3(.045, .014, .008), choc), sh * mix(.55, .75, choc));
  c += (hash(px) - .5) / 255. * 1.5;
  gl_FragColor = vec4(c, 1.);
}`;

export type Cream = {
  resize(w: number, h: number): void;
  stir(x: number, y: number, on: boolean): void;
  frame(t: number, blobs: THREE.Vector4[], cup: THREE.Vector4, center: THREE.Vector2, flood: number, dawn: number, shade: number): void;
  dispose(): void;
};

export function createCream(canvas: HTMLCanvasElement): Cream {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // colours below are written as final sRGB
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  const cam = new THREE.Camera();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const scene = new THREE.Scene().add(quad);
  const opts = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  let a = new THREE.WebGLRenderTarget(4, 4, opts), b = new THREE.WebGLRenderTarget(4, 4, opts);
  const sim = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: simFrag, depthTest: false, depthWrite: false, uniforms: {
    uPrev: { value: null }, uPx: { value: new THREE.Vector2() }, uA: { value: new THREE.Vector2(-9, -9) }, uB: { value: new THREE.Vector2(-9, -9) },
    uAspect: { value: 1 }, uForce: { value: 0 }, uRadius: { value: .05 }, uKeep: { value: .9965 } } });
  const draw = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: drawFrag, depthTest: false, depthWrite: false, uniforms: {
    uH: { value: null }, uFolds: { value: null }, uE: { value: new THREE.Vector2() }, uPx: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uCenter: { value: new THREE.Vector2(.5, .4) },
    uBlobs: { value: Array.from({ length: 18 }, () => new THREE.Vector4()) }, uCup: { value: new THREE.Vector4(0, 0, 1, 1) }, uFlood: { value: -1 }, uDawn: { value: -1 }, uShade: { value: 1 } } });
  const small = new THREE.WebGLRenderTarget(4, 4, opts);
  const fold = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: foldFrag, depthTest: false, depthWrite: false, uniforms: { uRes: { value: new THREE.Vector2(1, 1) }, uCenter: { value: new THREE.Vector2() }, uE: { value: new THREE.Vector2() }, uTime: { value: 0 } } });
  const p = new THREE.Vector2(-9, -9), last = new THREE.Vector2(-9, -9);
  let W = 1, H = 1, force = 0;
  return {
    resize(w, h) {
      W = w; H = h;
      renderer.setPixelRatio(Math.min(1, 1400 / w));
      renderer.setSize(w, h, false);
      const sh = 300, sw = Math.max(64, Math.round((sh * w) / h));
      a.setSize(sw, sh); b.setSize(sw, sh);
      sim.uniforms.uPx.value.set(1 / sw, 1 / sh); draw.uniforms.uPx.value.set(1 / sw, 1 / sh);
      sim.uniforms.uAspect.value = w / h; sim.uniforms.uRadius.value = Math.max(26, Math.min(44, w * .03)) / h;
      draw.uniforms.uRes.value.set(w, h); draw.uniforms.uE.value.set(Math.max(1 / sw, 1.5 / w), Math.max(1 / sh, 1.5 / h));
      small.setSize(Math.max(64, Math.round(Math.min(w, 1400) / 2.6)), Math.max(64, Math.round((Math.min(w, 1400) / w) * h / 2.6)));
    },
    stir(x, y, on) {
      p.set(x / W, 1 - y / H);
      if (last.x < -1 || !on) last.copy(p);
      force = on ? 1 : 0;
    },
    frame(t, blobs, cup, center, flood, dawn, shade) {
      const moved = p.distanceTo(last);
      sim.uniforms.uPrev.value = a.texture; sim.uniforms.uA.value.copy(last); sim.uniforms.uB.value.copy(p);
      sim.uniforms.uForce.value = moved > .0004 ? force * .85 : 0;
      last.copy(p);
      quad.material = sim; renderer.setRenderTarget(b); renderer.render(scene, cam);
      renderer.setRenderTarget(null); [a, b] = [b, a];
      const u = draw.uniforms;
      u.uH.value = a.texture; u.uTime.value = t; u.uCup.value.copy(cup); u.uCenter.value.copy(center); u.uFlood.value = flood; u.uDawn.value = dawn; u.uShade.value = shade;
      for (let i = 0; i < 18; i++) { if (blobs[i]) u.uBlobs.value[i].copy(blobs[i]); else u.uBlobs.value[i].set(0, 0, 0, 0); }
      const q = fold.uniforms; q.uRes.value.copy(u.uRes.value); q.uCenter.value.copy(u.uCenter.value); q.uE.value.copy(u.uE.value); q.uTime.value = t;
      u.uFolds.value = small.texture; quad.material = fold; renderer.setRenderTarget(small); renderer.render(scene, cam); renderer.setRenderTarget(null);
      quad.material = draw; renderer.render(scene, cam);
    },
    dispose() { a.dispose(); b.dispose(); small.dispose(); fold.dispose(); sim.dispose(); draw.dispose(); quad.geometry.dispose(); renderer.dispose(); },
  };
}
