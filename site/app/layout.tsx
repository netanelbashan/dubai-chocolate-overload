import type { Metadata, Viewport } from "next";
import "./globals.css";
import { asset } from "@/lib/asset";
import { FONT_FACES } from "@/lib/fonts";

const title = "Dubai Chocolate Overload | שוקולד דובאי בכוס, 8 שכבות";
const description = "בראוניז, שוקולד חם, קדאיף, קרם פיסטוק וגלידה בכוס אחת, עם חטיף שוקולד דובאי. גללו וראו אותה נבנית. אתר קונספט מאת Bashan Digital.";

export const metadata: Metadata = {
  title, description, icons: { icon: asset("/symbol.svg") },
  openGraph: { title: "הכוס הזו נבנית מול העיניים", description: "8 שכבות של שוקולד, פיסטוק וקדאיף. תגללו עד הסוף.", locale: "he_IL", type: "website" },
};
export const viewport: Viewport = { themeColor: "#DCE58C", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add("js")` }} />
        <link rel="preload" href={asset("/fonts/Karantina-latin-700.woff2")} as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href={asset("/fonts/Karantina-hebrew-700.woff2")} as="font" type="font/woff2" crossOrigin="" />
        <style dangerouslySetInnerHTML={{ __html: FONT_FACES }} />
      </head>
      <body>
        <a className="skip" href="#main">דלגו לתוכן</a>
        {children}
      </body>
    </html>
  );
}
