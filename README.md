# ImgTo (repo: pixelverse)

Free image tools that run in the browser — convert, compress, resize, edit and
remove backgrounds. Nothing is uploaded: the files never leave the machine they
were opened on.

**Live** — **[imgto.online](https://imgto.online)** · **[Source](https://github.com/rakib-sikder/pixelverse)**

---

## Why it exists

Every "free image converter" result on Google does the same thing: upload your
file to someone's server, convert it there, hand back a link, and keep a copy.
For a holiday photo that is merely rude. For a scanned passport, a signed
contract, or a medical image, it is a data leak with a download button.

The codecs those servers run compile to WebAssembly. So the conversion can
happen on the visitor's own machine instead, and the file never needs to be
uploaded at all.

PixelVerse does that. Drop in a batch, pick a target format, get a zip back.
No account, no upload, no server bill that scales with usage.

## Formats

| Format | Read | Write |
|---|:---:|:---:|
| JPEG | ✅ | ✅ |
| PNG | ✅ | ✅ (oxipng) |
| WebP | ✅ | ✅ |
| AVIF | ✅ | ✅ |
| JPEG XL | ✅ | ✅ |
| GIF | ✅ | ✅ |
| BMP | ✅ | ✅ |
| ICO | ✅ | ✅ (multi-size favicons) |
| TIFF | ✅ | ✅ |
| HEIC | ✅ | — |
| SVG | ✅ (raster) | — |

Everything runs client-side, TIFF included: `lib/engine/client/tiff.ts` writes
deflate-compressed TIFFs with the horizontal predictor.

## Features

- **Batch conversion** — drop a folder, download a zip
- **Target file size** — binary search over encoder quality to hit "under 200 KB"
- **Resize and crop** — with aspect-ratio-aware planning
- **Quality controls** per format, with sensible defaults
- **Parallel** — a worker pool sized to `navigator.hardwareConcurrency`
- **Dark mode**, keyboard accessible, no layout shift

## How it works

```
 UI (React 19)
    │
    ▼
 ConversionPool ──── spawns N module workers ────┐
    │                                            │
    │  Comlink RPC                               ▼
    │                                      worker.ts
    │                                            │
    │                          ┌─────────────────┼─────────────────┐
    │                          ▼                 ▼                 ▼
    │                     decode.ts           ops.ts           encode.ts
    │                    (wasm codecs)     (resize/crop)     (wasm codecs)
    │
```

Design decisions worth calling out:

**Codecs are dynamically imported.** `@jsquash/avif` alone is 8.1 MB. Loading
every codec up front would mean a ~22 MB download to convert one JPEG, so each
`decode`/`encode` is behind an `import()` and only the codecs a job actually
touches get fetched.

**Work happens in module workers, not the main thread.** WASM instantiation and
pixel loops block whatever thread they run on. Putting them in a pool keeps the
UI responsive while a 200-file batch runs, and lets conversions run in parallel
across cores.

**The format table is the single source of truth.** `lib/formats.ts` declares
what each format can decode and encode; the router, the server route's allowlist
and the UI's dropdowns all derive from it, so they cannot drift apart.

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm test            # vitest
npm run build       # production build
```

## Pages and SEO

Every page is statically exported and carries its own title, description,
canonical, Open Graph/Twitter card (`public/og.png`) and JSON-LD
(WebApplication, BreadcrumbList, HowTo, FAQPage; WebSite + Organization on the
home page). The sitemap, robots.txt and web manifest are generated from the same
lists the pages are, so they cannot drift.

- `lib/conversions.ts` — format-pair pages (`/heic-to-jpg`, `/png-to-tiff`, …).
- `lib/tools.ts` — task pages (`/compress-image-to-50kb`, `/photo-resizer-300x300`,
  `/watermark-image`, …), each opening the converter with a preset. Entries
  marked `custom` have their own route: `/remove-background`, `/image-to-base64`.
- Hubs: `/tools`, `/image-converter`. Static: `/about`, `/privacy-policy`, `/terms`, `/contact`.

`src/lib/pages.test.ts` fails the build on duplicate slugs/titles/descriptions,
over-long titles, broken related links or a pairing the engine cannot do.
Regenerate icons and the social card with `node scripts/generate-assets.mjs`.

## Background removal

`/remove-background` runs an image-segmentation model in a Web Worker with
transformers.js (loaded from jsDelivr at runtime, not bundled). Default model:
`onnx-community/ormbg-ONNX` (Apache-2.0, 44 MB, WASM). Where WebGPU exists an HD
option uses `onnx-community/BiRefNet_lite-ONNX` (MIT, 115 MB), falling back to
the standard model if it fails — BiRefNet exceeds the 4 GB WASM heap on CPU.
Model files come from the Hugging Face CDN and are cached; images stay local.

## Ads

Google AdSense (`ca-pub-3572966239030187`, script in `<head>`, `public/ads.txt`)
plus Adsterra units. The Adsterra loader URLs are build-time env vars, kept out
of this public repo in `.env.production.local` (gitignored):

```bash
NEXT_PUBLIC_ADSTERRA_BANNER_WIDE=…   # 728x90      NEXT_PUBLIC_ADSTERRA_BANNER_NARROW=…  # 320x50
NEXT_PUBLIC_ADSTERRA_SKYSCRAPER=…    # 160x600     NEXT_PUBLIC_ADSTERRA_RAIL=…           # 160x300
NEXT_PUBLIC_ADSTERRA_RECTANGLE=…     # 300x250     NEXT_PUBLIC_ADSTERRA_BANNER_SMALL=…   # 468x60
NEXT_PUBLIC_ADSTERRA_NATIVE=…        NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR=…
NEXT_PUBLIC_ADSTERRA_INPAGE=…        NEXT_PUBLIC_ADSTERRA_POPUNDER=…
GOOGLE_SITE_VERIFICATION=<code>      # optional, Search Console HTML-tag method
```

Each value is the full loader URL from the Adsterra dashboard (the loader domain
is per-publisher). Copy the file from the machine that last deployed, or read
the URLs out of the live page source.

## Deploying

imgto.online is the `pixelverse` Cloudflare Worker serving `out/` as static
assets (`wrangler.jsonc`, custom domains imgto.online and www.imgto.online).

```bash
npx wrangler login     # once
npm run deploy         # build → refuse if the ad units are missing → wrangler deploy
```

`scripts/check-ads-env.mjs` stops a deploy whose build has no ads in it.

## Testing

```bash
npm run typecheck && npm run lint && npm test   # unit tests
npm run build && npx wrangler dev --port 8787 --local
npm run test:e2e                                 # Playwright: every page + every tool, outputs inspected with Pillow
```

## A note on the build

`npm run build` passes `--webpack` deliberately.

Turbopack (Next 16.3.0) does not finish a production build of this project — it
hangs after "Creating an optimized production build" with no further output.
Bisected to the module worker in `lib/engine/client/pool.ts`, whose dependency
graph pulls in ~22 MB of dynamically imported WASM. Under webpack the same tree
builds in about 10 seconds. `next dev` still uses Turbopack and is unaffected.

`npm run build:turbopack` is kept so this can be re-tested after a Next upgrade.
Full reasoning is in the comment block in `next.config.ts`.

## Roadmap

- **SVG output** (raster-to-vector), **image ↔ PDF** (the sister site
  pdfshrink.mooo.com covers JPG to PDF), visual crop, logo watermarks,
  selective blur, AI upscaling, collage maker.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind v4 · Base UI · Zustand · Comlink ·
[jSquash](https://github.com/jamsinclair/jSquash) WASM codecs · libheif-js ·
utif2 · gifenc · Vitest · transformers.js (background removal) · Cloudflare Workers static assets

## Licence

Not set yet — add a `LICENSE` file before making the repo public. MIT is the
usual choice for a portfolio project.
