import { asset } from "@/lib/asset";
import data from "./film.json";

export const STEPS = data.steps;
export const STARTS = STEPS.map((_, i) => STEPS.slice(0, i).reduce((a, s) => a + s.n, 0));
export const FRAMES = STARTS[STARTS.length - 1] + STEPS[STEPS.length - 1].n;
/** Screens of scroll each step gets: the taking apart, eight layers, the last pour. */
export const SCREENS = [1.6, 1, .9, .9, 1.1, .95, .9, .9, 1.25, 1.5];
export const TOTAL = SCREENS.reduce((a, b) => a + b, 0);

/** Scroll position (in screens) -> which step, how far into it, and the film frame. */
export function locate(at: number) {
  let i = 0, a = Math.min(TOTAL, Math.max(0, at));
  while (i < SCREENS.length - 1 && a >= SCREENS[i]) { a -= SCREENS[i]; i++; }
  const x = Math.min(1, a / SCREENS[i]), run = x * .55 + x * x * (3 - 2 * x) * .45; // lingers a little on every layer
  const s = STEPS[i];
  return { step: i, x, frame: Math.min(FRAMES - 1, STARTS[i] + s.n * run), time: s.t0 + (s.t1 - s.t0) * run };
}

export const frameUrl = (size: "large" | "small", i: number) => asset(`/film/${size}/${String(i).padStart(3, "0")}.avif`);

/** Rim of the glass through the film: [second, height from the top, half width], as parts of the picture. */
const RIM = [[0, .28, .37], [2, .5, .3], [3.4, .74, .28], [3.8, .62, .29], [4, .49, .36], [4.2, .33, .38], [4.4, .2, .4], [5, .07, .44], [5.4, .04, .47], [7.9, .04, .47], [8.2, .06, .47], [8.6, .17, .46], [9, .31, .44], [10.2, .34, .45], [11, .36, .44], [11.5, .5, .4], [11.8, .67, .41], [12.6, .68, .41], [13, .5, .39], [13.6, .38, .37], [15, .3, .37], [20, .28, .37]];
export function rim(t: number) {
  let i = 0; while (i < RIM.length - 2 && RIM[i + 1][0] < t) i++;
  const [t0, y0, w0] = RIM[i], [t1, y1, w1] = RIM[i + 1], k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  return { y: y0 + (y1 - y0) * k, half: w0 + (w1 - w0) * k };
}

export type Film = { seek(frame: number, moving: boolean): void; load(all: boolean): void; first: Promise<void>; dispose(): void };

/** Frames stay compressed in memory. Only the ones around the current position are kept unpacked. */
export function createFilm(canvas: HTMLCanvasElement, glow: HTMLCanvasElement, small: boolean): Film {
  const size = small ? "small" : "large", unit = small ? 2 : 1, KEY = 16;
  canvas.width = small ? 600 : 864; canvas.height = small ? 750 : 1080; glow.width = 24; glow.height = 30;
  const g = canvas.getContext("2d", { alpha: false })!, gg = glow.getContext("2d", { alpha: false })!;
  const blobs = new Map<number, Blob>(), open = new Map<number, ImageBitmap>(), busy = new Set<number>(), asked = new Set<number>();
  let queue: number[] = [], loading = 0, cur = 0, dir = 1, dead = false, drawn = "", soft = .3;
  const plan: number[] = [];
  for (let s = KEY; s >= unit; s /= 2) for (let i = 0; i < FRAMES; i += s) if (!plan.includes(i)) plan.push(i);
  const last = Math.floor((FRAMES - 1) / unit) * unit; if (!plan.slice(0, 30).includes(last)) { plan.splice(plan.indexOf(last), 1); plan.unshift(last); }

  async function get(i: number) {
    loading++;
    try { const r = await fetch(frameUrl(size, i)); if (!r.ok) throw new Error(r.url); blobs.set(i, await r.blob()); }
    catch { asked.delete(i); }
    finally { loading--; }
    if (!dead) { pump(); unpack(); }
  }
  function pump() {
    while (loading < 6 && queue.length) {
      // the rough pass first, then whatever is closest to where the visitor is
      let at = 0; if (queue[0] % KEY) { let best = 1e9; queue.forEach((q, n) => { const d = Math.abs(q - cur); if (d < best) { best = d; at = n; } }); }
      const [i] = queue.splice(at, 1); if (asked.has(i)) continue; asked.add(i); void get(i);
    }
  }
  function unpack() {
    if (dead) return;
    const near: number[] = [], base = Math.round(cur / unit) * unit;
    for (let d = 0; d <= 10; d++) { near.push(base + d * unit * dir); if (d < 5) near.push(base - d * unit * dir); }
    for (const [i, b] of open) if (i % KEY && Math.abs(i - cur) > 16 * unit) { b.close(); open.delete(i); }
    const key = [...blobs.keys()].filter((i) => i % KEY === 0 && !open.has(i)).sort((a, b) => Math.abs(a - cur) - Math.abs(b - cur));
    for (const i of [...near, ...key]) {
      if (busy.size >= 4) return;
      const blob = blobs.get(i); if (!blob || open.has(i) || busy.has(i)) continue;
      busy.add(i);
      createImageBitmap(blob).then((b) => { if (dead) b.close(); else open.set(i, b); }, () => blobs.delete(i)).finally(() => { busy.delete(i); if (!dead) { unpack(); draw(); } });
    }
  }
  function draw() {
    let lo = -1, hi = 1e9;
    for (const i of open.keys()) { if (i <= cur && i > lo) lo = i; if (i > cur && i < hi) hi = i; }
    const A = open.get(lo) ?? open.get(hi), B = open.get(hi); if (!A) return;
    const mix = lo >= 0 && B && hi - lo <= 2 ? Math.min(1, Math.max(0, ((cur - lo) / (hi - lo) - .5) / (2 * soft) + .5)) : 0, pick = lo >= 0 && B && hi - lo > 2 && cur - lo > hi - cur ? B : A;
    const tag = `${lo}|${hi}|${mix.toFixed(2)}|${pick === B}`; if (tag === drawn) return; drawn = tag;
    g.globalAlpha = 1; g.drawImage(pick, 0, 0, canvas.width, canvas.height);
    if (mix > .02 && B) { g.globalAlpha = mix; g.drawImage(B, 0, 0, canvas.width, canvas.height); }
    gg.drawImage(canvas, 0, 0, 24, 30);
  }
  const first = fetch(frameUrl(size, 0)).then((r) => { if (!r.ok) throw new Error(r.url); return r.blob(); }).then(async (b) => { const bmp = await createImageBitmap(b); blobs.set(0, b); asked.add(0); open.set(0, bmp); draw(); });
  return {
    first,
    load(all) { queue = plan.filter((i) => !asked.has(i) && (all || i % KEY === 0)); pump(); },
    seek(f, moving) {
      const s = moving ? .3 : .01; // neighbours melt together only while moving; at rest one clean picture
      if (Math.abs(f - cur) < .01 && s === soft) return; soft = s;
      if (f !== cur) dir = f > cur ? 1 : -1; cur = f; unpack(); draw();
    },
    dispose() { dead = true; queue = []; for (const b of open.values()) b.close(); open.clear(); blobs.clear(); },
  };
}
