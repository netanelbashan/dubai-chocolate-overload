import { asset } from "./asset";

// Kept out of globals.css: a stylesheet cannot add the site folder to these addresses.
export const FONT_FACES = [
  `@font-face{font-family:"Karantina";font-weight:700;font-display:swap;src:url("${asset("/fonts/Karantina-hebrew-700.woff2")}") format("woff2");unicode-range:U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}`,
  `@font-face{font-family:"Karantina";font-weight:700;font-display:swap;src:url("${asset("/fonts/Karantina-latin-700.woff2")}") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-200B,U+2011-206F,U+20AC,U+2122,U+2212,U+2215}`,
  `@font-face{font-family:"Heebo";font-weight:100 900;font-display:swap;src:url("${asset("/fonts/Heebo-hebrew.woff2")}") format("woff2");unicode-range:U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}`,
  `@font-face{font-family:"Heebo";font-weight:100 900;font-display:swap;src:url("${asset("/fonts/Heebo-latin.woff2")}") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-200B,U+2011-206F,U+20AC,U+2122,U+2212,U+2215}`,
].join("");
