import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: every page is prerendered to `out/`, which the `pixelverse`
  // Cloudflare Worker serves as assets on imgto.online (see wrangler.jsonc).
  // Nothing needs a server — every codec, including TIFF, runs in the browser.
  output: "export",

  // NOTE — `npm run build` passes `--webpack` on purpose.
  //
  // Turbopack (16.3.0) never finishes `next build` for this project: it hangs
  // after "Creating an optimized production build". Bisected to the module
  // worker in lib/engine/client/pool.ts — `new Worker(new URL("./worker.ts",
  // import.meta.url), { type: "module" })` — whose dependency graph reaches
  // ~22 MB of dynamically imported wasm codecs. Under webpack the same tree
  // builds in about 10 seconds. `next dev` still uses Turbopack and is
  // unaffected. Retry `npm run build:turbopack` after a Next upgrade.

  // The @jsquash codecs load their .wasm siblings via `new URL(..., import.meta.url)`.
  // Both bundlers understand that as an asset reference, so no loader config is
  // needed — but keep them out of any transpile pass that would rewrite it.
  transpilePackages: [],
};

export default nextConfig;
