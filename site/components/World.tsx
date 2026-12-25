"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Hero from "./hero/Hero";
import Journey from "./journey/Journey";
import Ready from "./ready/Ready";
import type { WorldScene } from "./hero/scene";

/** One pinned stage behind and in front of three zones: the hero, the journey and the finished cup share the cup, the counter and the ingredients. */
export default function World() {
  const root = useRef<HTMLDivElement>(null), stage = useRef<HTMLCanvasElement>(null), cream = useRef<HTMLCanvasElement>(null);
  const film = useRef<HTMLCanvasElement>(null), glow = useRef<HTMLCanvasElement>(null);
  const api = useRef<WorldScene | null>(null);
  const [paused, setPaused] = useState(false), [step, setStep] = useState(0);

  useEffect(() => {
    let dead = false; const el = root.current!, hero = el.querySelector<HTMLElement>(".hero")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const enter = () => { hero.dataset.inView = ""; api.current?.enter(); };
    window.addEventListener("loader:done", enter);
    if (document.documentElement.dataset.loaded !== undefined) enter();
    const ready = () => { document.documentElement.dataset.hero = "ready"; window.dispatchEvent(new Event("hero:ready")); };
    const still = () => { el.dataset.still = ""; };
    if (reduced) still();
    // next tick, so a mount that is thrown away at once (React in development) never touches the canvases
    const start = window.setTimeout(() => import("./hero/scene").then(({ createWorld }) => createWorld({
      root: el, hero, journey: el.querySelector<HTMLElement>(".journey")!, bigSlot: el.querySelector<HTMLElement>(".big-slot")!, slot: el.querySelector<HTMLElement>(".cup-slot")!,
      scene: stage.current!, cream: cream.current!, film: film.current!, glow: glow.current!, reduced, onStep: setStep, onFilmError: still,
    }))
      .then((s) => { if (dead) return s.dispose(); api.current = s; el.dataset.live = ""; if (hero.dataset.inView !== undefined) s.enter(); ready(); })
      .catch((err) => { console.warn("3D scene unavailable, showing still pictures.", err); still(); ready(); }), 0);
    return () => { dead = true; clearTimeout(start); window.removeEventListener("loader:done", enter); api.current?.dispose(); api.current = null; delete el.dataset.live; };
  }, []);
  useEffect(() => { api.current?.setPaused(paused); }, [paused]);

  const point = useCallback((id: string | null) => api.current?.point(id), []);
  const pause = { paused, toggle: () => setPaused((p) => !p) };
  return (
    <div ref={root} className="world">
      <div className="layer low" aria-hidden><div className="back">
        <canvas ref={cream} className="cream" />
        <canvas ref={glow} className="glow" />
        <canvas ref={film} className="film" />
      </div></div>
      <div className="layer top" aria-hidden><div className="front"><canvas ref={stage} className="stage" /></div></div>
      <Hero pause={pause} />
      <Journey pause={pause} step={step} />
      <Ready pause={pause} onPoint={point} />
    </div>
  );
}
