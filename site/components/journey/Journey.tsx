import Counter from "@/components/reactbits/Counter";
import Pause, { type PauseState } from "@/components/Pause";
import { FRAMES, STARTS, STEPS, TOTAL, frameUrl } from "./film";

/* a = the lines right of the glass, b = left of it. The numbers are the widest line, in font sizes. */
const COPY = [
  { a: ["מתחילים"], b: ["מכוס", "ריקה"], p: "תגללו, והיא תתמלא.", w: 2.35, wb: 1.35, m: 2.81, still: .55 },
  { a: ["בראוניז"], b: ["פאדג'י"], p: "דחוסים ורכים. הכפית שוקעת לאט.", w: 2.01, wb: 1.88, m: 2.01, still: .8 },
  { a: ["שוקולד"], b: ["חם", "ונוזלי"], p: "נמזג חם, ונכנס לכל סדק בבראוניז.", w: 2.03, wb: 1.44, m: 2.4, still: .5 },
  { a: ["קדאיף"], b: ["קלוי", "ומקורמל"], p: "קלוי עד שהוא מתפצפץ.", w: 1.78, wb: 2.26, m: 3.58, still: .6 },
  { a: ["קרם", "פיסטוק"], b: ["עשיר"], p: "ירוק, סמיך, ונמרח על הכול.", w: 2, wb: 1.5, m: 3.26, still: .4 },
  { a: ["גלידת"], b: ["וניל"], p: "קרה, על שוקולד חם. כדאי למהר.", w: 1.62, wb: 1.01, m: 1.62, still: .45 },
  { a: ["קראמבל"], b: ["פיסטוק"], p: "פירורי פיסטוק ושברי שוקולד, שנתקעים בגלידה.", w: 2.18, wb: 2, m: 2.18, still: .5 },
  { a: ["קצפת"], b: ["מפנקת"], p: "רגע אחד אוורירי, לפני הכתר.", w: 1.52, wb: 1.77, m: 1.77, still: .6 },
  { a: ["חטיף", "שוקולד"], b: ["דובאי"], p: "במילוי פיסטוק. אצל אחרים הוא כל הקינוח.", w: 2.03, wb: 1.55, m: 3.62, still: .55 },
  { a: ["ועכשיו,"], b: ["השוקולד"], p: "עוד מזיגה חמה, על הכול.", w: 2.09, wb: 2.4, m: 2.4, still: .97 },
];

export default function Journey({ step, pause }: { step: number; pause: PauseState }) {
  const layer = step > 0 && step < 9;
  return (
    <section id="journey" className="journey" aria-label="איך הכוס נבנית" style={{ "--total": TOTAL } as React.CSSProperties}>
      <div className="pin">
        <ol className="steps">
          {COPY.map((c, i) => {
            const H = i ? "h3" : "h2", frame = Math.min(FRAMES - 1, Math.floor((STARTS[i] + STEPS[i].n * c.still) / 2) * 2);
            const lines = (l: string[]) => l.map((t) => <span className="ln" key={t}><span>{t} </span></span>);
            return (
              <li key={c.a[0]} className="step" data-layout-ok={i === step ? undefined : "waiting its turn, transparent"} data-on={i === step || undefined} data-side={i < step ? "past" : i > step ? "next" : undefined} data-row={i && i % 2 === 0 ? "" : undefined}
                style={{ "--wa": c.w, "--wb": c.wb, "--wm": c.m, "--lb": c.b.length } as React.CSSProperties}>
                {/* only shown when there is no scrolling film */}
                <img className="shot" src={frameUrl("large", frame)} alt="" loading="lazy" width={864} height={1080} />
                <p className={i > 0 && i < 9 ? "tag sr-live" : "tag sr-live gone"}>{i === 0 ? "8 שכבות" : i < 9 ? `שכבה ${i} מתוך 8` : ""}</p>
                <H className="word"><span className="a" data-layout-ok="line masks">{lines(c.a)}</span><span className="b" data-layout-ok="line masks">{lines(c.b)}</span></H>
                <p className="say">{c.p}</p>
              </li>
            );
          })}
        </ol>
        <div className="count" aria-hidden data-off={step === 9 || undefined}>
          <Counter value={layer ? step : 8} fontSize="var(--num)" fontWeight={700} fade={.12} intro={false} bounce={.15} />
          <span>{layer ? <>שכבה<br />מתוך 8</> : "שכבות"}</span>
        </div>
        <div className="tools" data-solid>
          <Pause {...pause} />
          <a className="skip-film" href="#ready">
            <svg viewBox="0 0 40 48" width="34" height="41" aria-hidden>
              <defs><clipPath id="lvl"><path d="M1 1h38l-5 46H6z" /></clipPath></defs>
              <g clipPath="url(#lvl)"><rect width="40" height="48" fill="var(--milk)" /><rect className="level" width="40" height="48" fill="var(--bg)" /></g>
            </svg>
            דלגו לכוס המוכנה
          </a>
        </div>
      </div>
    </section>
  );
}
