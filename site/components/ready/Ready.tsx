"use client";
import { asset } from "@/lib/asset";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import Pause, { type PauseState } from "@/components/Pause";
import Magnet from "@/components/reactbits/Magnet";

/** The sentence, cut where an ingredient can answer. `id` is what the scene makes jump out of the cup. */
const PARTS: { pre?: string; t: string; id: string; end: string }[] = [
  { t: "בראוניז", id: "brownie1", end: "," },
  { t: "שוקולד חם", id: "pour", end: "," },
  { t: "קדאיף", id: "kadaif", end: "," },
  { t: "קרם פיסטוק", id: "pistachio1", end: "," },
  { t: "גלידת וניל", id: "vanilla", end: "," },
  { t: "קראמבל", id: "crumble", end: "," },
  { t: "קצפת", id: "cream", end: "" },
  { pre: "ו", t: "חטיף דובאי", id: "chocolate", end: "." },
];
const SHARE = "ראיתי עכשיו כוס נבנית משמונה שכבות של שוקולד ופיסטוק. עכשיו בא לי אחת.";

async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* no permission, or not a secure page */ }
  const t = document.createElement("textarea"); t.value = text; t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select();
  try { return document.execCommand("copy"); } finally { t.remove(); }
}

export default function Ready({ pause, onPoint }: { pause: PauseState; onPoint(id: string | null): void }) {
  const root = useRef<HTMLElement>(null), timer = useRef(0);
  const [note, setNote] = useState("");

  useEffect(() => {
    const el = root.current!;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.inView = ""; io.disconnect(); } }, { threshold: .3 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer.current); };
  }, []);

  async function share() {
    const url = location.origin + location.pathname;
    if (navigator.share) {
      try { await navigator.share({ title: "הכוס הזו נבנית מול העיניים", text: SHARE, url }); return; }
      catch (e) { if ((e as Error).name === "AbortError") return; }
    }
    setNote((await copy(url)) ? "הקישור הועתק." : url);
    clearTimeout(timer.current); timer.current = window.setTimeout(() => setNote(""), 5000);
  }

  return (
    <section id="ready" ref={root} className="ready" aria-labelledby="ready-name">
      <div className="ready-in">
        <div className="big-slot"><img src={asset("/hero/cup-poster.webp")} width={720} height={1367} alt="" loading="lazy" draggable={false} /></div>
        <div className="serve">
          <h2 id="ready-name" className="done" data-layout-ok="line masks, the pour runs through the gap on purpose">
            <span className="ln"><span>הכוס שלכם </span></span>
            <span className="ln"><span>מוכנה</span></span>
          </h2>
          <p className="inside" data-solid onPointerLeave={() => onPoint(null)}>
            {PARTS.map((p) => (
              <Fragment key={p.id}><span className="nb">{p.pre}<span className="bite" onPointerEnter={() => onPoint(p.id)} onPointerDown={() => onPoint(p.id)}>{p.t}</span>{p.end}</span> </Fragment>
            ))}
          </p>
          <div className="strip" data-solid>
            <p className="facts"><b>500 מ&quot;ל</b><b className="hot">69 ₪</b><span>מחיר וגודל<br />לדוגמה</span></p>
            <div className="acts">
              <Magnet padding={60} magnetStrength={5} maxOffset={12}><Link className="btn btn-big" href="/order" prefetch={false}>להזמנת הכוס</Link></Magnet>
              <button type="button" className="share" onClick={share}>
                <svg width="20" height="22" viewBox="0 0 20 22" fill="currentColor" aria-hidden><path d="M10 0l6 6.200h-4.200V14H8.200V6.200H4z" /><path d="M0 9h5v3H3.300l1 7h11.400l1-7H15V9h5l-1.800 13H1.800z" /></svg>
                לשיתוף הכוס
              </button>
              <Pause {...pause} />
              <p className="note" role="status" data-on={note ? "" : undefined}>{note}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
