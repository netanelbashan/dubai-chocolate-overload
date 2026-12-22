// Cuts the film into still frames for the scroll. Large screens get every frame, phones every second one.
// node build-film.mjs <film.mp4> <ffmpeg> <path to sharp> <large|small>
import { spawn } from "child_process";
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
const [film, ffmpeg, sharpPath, size] = process.argv.slice(2);
const sharp = createRequire(import.meta.url)(sharpPath);
const here = path.dirname(fileURLToPath(import.meta.url));
const { steps } = JSON.parse(fs.readFileSync(path.join(here, "../components/journey/film.json"), "utf8"));
const [W, H, q, every] = size === "small" ? [600, 750, 46, 2] : [864, 1080, 45, 1];
const out = path.join(here, "../public/film", size); fs.mkdirSync(out, { recursive: true });
const want = new Map(); let i = 0;
for (const s of steps) for (let k = 0; k < s.n; k++, i++) if (i % every === 0) want.set(Math.round((s.t0 + ((s.t1 - s.t0) * k) / s.n) * 60), [...(want.get(Math.round((s.t0 + ((s.t1 - s.t0) * k) / s.n) * 60)) ?? []), i]);
const p = spawn(ffmpeg, ["-v", "error", "-i", film, "-vf", `scale=${W}:${H}:flags=lanczos`, "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]);
const F = W * H * 3; let buf = Buffer.allocUnsafe(F), at = 0, n = 0, bytes = 0, files = 0; const live = new Set();
for await (const chunk of p.stdout) {
  let c = 0;
  while (c < chunk.length) {
    const take = Math.min(F - at, chunk.length - c); chunk.copy(buf, at, c, c + take); at += take; c += take;
    if (at === F) {
      const ids = want.get(n);
      if (ids) {
        const job = sharp(buf, { raw: { width: W, height: H, channels: 3 } }).avif({ quality: q, effort: 3 }).toBuffer().then((b) => { for (const id of ids) { fs.writeFileSync(path.join(out, String(id).padStart(3, "0") + ".avif"), b); bytes += b.length; files++; } live.delete(job); });
        live.add(job); buf = Buffer.allocUnsafe(F); if (live.size >= 3) await Promise.race(live);
      }
      at = 0; n++;
    }
  }
}
await Promise.all(live);
console.log(size, files, "frames", (bytes / 1048576).toFixed(1) + "MB");
