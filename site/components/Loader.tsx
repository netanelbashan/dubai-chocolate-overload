"use client";
import { useEffect, useRef } from "react";

/** The logo cup fills while the scene loads. Leaves after 1.3s at the earliest, 5s at the latest. */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null), fill = useRef<SVGRectElement>(null);
  useEffect(() => {
    const t0 = performance.now(); let raf = 0, p = 0, last = t0, ready = false, out = false;
    const onReady = () => { ready = true; };
    window.addEventListener("hero:ready", onReady);
    if (document.documentElement.dataset.hero) ready = true;
    const leave = () => { if (out) return; out = true; root.current?.setAttribute("data-done", ""); document.documentElement.dataset.loaded = ""; window.dispatchEvent(new Event("loader:done")); };
    const tick = (now: number) => {
      const dt = Math.max(0, now - last) / 1000; last = now;
      const full = ready && now - t0 > 900; p += ((full ? 1.02 : .82) - p) * (1 - Math.exp(-dt * (full ? 9 : 2)));
      fill.current?.setAttribute("y", String(200 - 200 * Math.min(1, p)));
      if (p >= 1) leave(); else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const cap = window.setTimeout(leave, 5000);
    return () => { cancelAnimationFrame(raf); clearTimeout(cap); window.removeEventListener("hero:ready", onReady); };
  }, []);
  const cup = <><path d="M34 62C34 44 50 42 58 38C60 20 84 20 100 4C108 20 138 20 142 38C152 42 166 44 166 62Z" /><path d="M38 71H162L157 106H43ZM44.500 115H155.500L150.500 150H49.500ZM51 159H149L144 194H56Z" /></>;
  return (
    <div ref={root} className="loader" role="status">
      <svg className="drip" viewBox="0 0 1440 160" preserveAspectRatio="none" fill="currentColor" aria-hidden><path d="M0 160V70C60 70 70 20 130 20S210 96 270 96 350 0 430 0 520 84 590 84 660 44 730 44 800 110 870 110 950 28 1030 28 1110 92 1180 92 1250 12 1320 12 1390 60 1440 60V160Z" /></svg>
      <svg className="cup" viewBox="0 0 200 200" aria-hidden>
        <defs><clipPath id="cupFill"><rect ref={fill} x="0" y="200" width="200" height="200" /></clipPath></defs>
        <g fill="#6B2F1A">{cup}</g><g fill="#DCE58C" clipPath="url(#cupFill)">{cup}</g>
      </svg>
      <p>ממלאים את הכוס</p>
    </div>
  );
}
