import Link from "next/link";
export const metadata = { title: "העמוד עוד לא מוכן | Dubai Chocolate Overload" };
export default function NotFound() {
  return (
    <main id="main" className="next" style={{ minHeight: "100svh", gap: 24, justifyItems: "center" }}>
      <h1 style={{ font: "700 var(--t-title)/.9 var(--font-title)", margin: 0 }}>הכוס הזו עוד ריקה</h1>
      <p>העמוד הזה עוד לא נבנה.</p>
      <Link className="btn" href="/">חזרה לדף הבית</Link>
    </main>
  );
}
