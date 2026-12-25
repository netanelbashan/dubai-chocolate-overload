"use client";
import { asset } from "@/lib/asset";
import Link from "next/link";
import { useEffect, useState } from "react";
import Pause, { type PauseState } from "@/components/Pause";
import CircularText from "@/components/reactbits/CircularText";
import Magnet from "@/components/reactbits/Magnet";

// Letters run clockwise in the ring, so Hebrew goes in backwards to read correctly.
const RING = Array.from("מחיר לדוגמה · ").reverse().join("");

export default function Hero({ pause }: { pause: PauseState }) {
  const [small, setSmall] = useState(false);
  useEffect(() => { const mq = matchMedia("(max-width: 899px)"), sync = () => setSmall(mq.matches); sync(); mq.addEventListener("change", sync); return () => mq.removeEventListener("change", sync); }, []);

  return (
    <section className="hero" aria-labelledby="hero-name">
      <div className="cup-slot">
        <img src={asset("/hero/cup-poster.webp")} width={720} height={1367} fetchPriority="high" draggable={false}
          alt="כוס שקופה עם שכבות של בראוניז, שוקולד, קרם פיסטוק וגלידת וניל, קצפת וחטיף שוקולד דובאי למעלה, ושברי פיסטוק על השפה" />
      </div>
      <div className="copy">
        <h1 id="hero-name" className="name" data-layout-ok="line masks for the entrance, tight leading on purpose">
          <span className="ln"><span>Dubai </span></span>
          <span className="ln"><span className="hot">Chocolate </span></span>
          <span className="ln"><span>Overload</span></span>
        </h1>
        <p className="lead soft">שמונה שכבות של שוקולד, פיסטוק וקדאיף בכוס אחת. למעלה מחכה חטיף שוקולד דובאי.</p>
        <div className="go soft" data-solid>
          <Magnet padding={60} magnetStrength={5} maxOffset={12}><Link className="btn btn-big" href="/order" prefetch={false}>להזמנת הכוס</Link></Magnet>
          <a className="more" href="#journey">לראות איך היא נבנית
            <svg width="14" height="16" viewBox="0 0 14 16" fill="var(--accent)" aria-hidden><path d="M0 0h14l-3 16H3z" /></svg>
          </a>
        </div>
      </div>

      <div className="stamp" data-solid data-layout-ok="ring text turns inside the circle">
        <span className="sr">מחיר לדוגמה: 69 ₪</span>
        <div aria-hidden>
          <CircularText key={small ? "s" : "l"} text={RING} repeat={2} size={small ? 104 : 136} fontSize={14} fontWeight={700} spinDuration={pause.paused ? 0 : 26} direction="counterclockwise" onHover="speedUp" draggable>
            <b>69 ₪</b>
          </CircularText>
        </div>
      </div>

      <p className="edge open soft" style={{ margin: 0 }}>
        <svg className="clock" width="22" height="22" viewBox="0 0 22 22" aria-hidden><circle cx="11" cy="11" r="11" fill="var(--ink)" /><path d="M11 5v6l4 3" fill="none" stroke="var(--bg)" strokeWidth="2.500" strokeLinecap="round" /></svg>
        פתוח 24 שעות · מגיע עד הבית
      </p>
      <div className="edge play soft" data-solid>
        <span>מסובבים את הכוס, וזורקים לתוכה מה שבא</span>
        <Pause {...pause} />
      </div>
    </section>
  );
}
