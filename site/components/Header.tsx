"use client";
import { asset } from "@/lib/asset";
import Link from "next/link";
import { useRef } from "react";

const LINKS = [["/#journey", "איך הכוס נבנית"], ["/whats-inside", "מה בפנים ושאלות"]] as const;

export default function Header() {
  const sheet = useRef<HTMLDialogElement>(null);
  const close = () => sheet.current?.close();
  return (
    <header className="bar">
      <Link className="logo" href="/" aria-label="Dubai Chocolate Overload, לדף הבית"><img src={asset("/symbol.svg")} alt="" width={48} height={48} /></Link>
      <nav aria-label="ראשי">{LINKS.map(([h, t]) => <Link key={h} className="navlink" href={h} prefetch={false}>{t}</Link>)}</nav>
      <Link className="btn" href="/order" prefetch={false}>להזמנת הכוס</Link>
      <button type="button" className="burger" aria-label="פתיחת התפריט" onClick={() => sheet.current?.showModal()}>
        <svg width="26" height="22" viewBox="0 0 26 22" fill="currentColor" aria-hidden><path d="M0 0h26l-1.200 5H1.200zM2 8.500h22l-1.200 5H3.200zM4 17h18l-1.200 5H5.200z" /></svg>
      </button>
      <dialog ref={sheet} className="sheet" aria-label="תפריט">
        <button type="button" className="close" aria-label="סגירת התפריט" onClick={close}>
          <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4" aria-hidden><path d="M3 3l18 18M21 3L3 21" /></svg>
        </button>
        {LINKS.map(([h, t]) => <Link key={h} className="big" href={h} prefetch={false} onClick={close}>{t}</Link>)}
        <Link className="big" href="/order" prefetch={false} onClick={close}>להזמנת הכוס</Link>
        <img className="sheet-cup" src={asset("/hero/cup-poster.webp")} alt="" loading="lazy" width={720} height={1367} />
      </dialog>
    </header>
  );
}
