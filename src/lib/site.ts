/**
 * The canonical origin, used for canonical links, Open Graph URLs, structured
 * data, the sitemap and robots.txt.
 *
 * The site is a static export served by the `pixelverse` Cloudflare Worker on
 * imgto.online, so that is the default. `NEXT_PUBLIC_SITE_URL` overrides it
 * (e.g. for a staging copy) — never let a preview canonicalise to itself.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://imgto.online").replace(
  /\/+$/,
  "",
);

export const SITE_NAME = "ImgTo";

/** Used in the title tag of the home page and as the default OG title. */
export const SITE_TAGLINE = "Free Online Image Converter, Compressor & Editor";

export const REPO_URL = "https://github.com/rakib-sikder/pixelverse";

/** The sister PDF site — linked from the footer and relevant tool pages. */
export const PDF_SITE_URL = "https://pdfshrink.mooo.com";

/**
 * Google AdSense publisher id. Not a secret — it is printed in every page and
 * in /ads.txt — so it lives here rather than in the environment.
 */
export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "ca-pub-3572966239030187";

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
