// Files in public/ need the folder the site lives in (GitHub Pages serves it from /<repo name>/).
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => BASE + path;
