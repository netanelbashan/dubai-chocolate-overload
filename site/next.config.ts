import type { NextConfig } from "next";
import path from "node:path";
// With NEXT_PUBLIC_BASE_PATH set (see .github/workflows/pages.yml) the build is a static site in out/.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH;
const config: NextConfig = {
  devIndicators: false, turbopack: { root: path.resolve(__dirname) },
  ...(basePath ? { output: "export" as const, basePath, trailingSlash: true } : {}),
};
export default config;
