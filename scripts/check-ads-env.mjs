// Run before `wrangler deploy`: the ad units are baked into the static export at
// build time, so a build made without them would ship an ad-free site. Fail
// loudly instead. Reads the same files Next does for a production build.
import { readFileSync, existsSync } from "node:fs";

const REQUIRED = [
  "NEXT_PUBLIC_ADSTERRA_BANNER_WIDE",
  "NEXT_PUBLIC_ADSTERRA_BANNER_NARROW",
  "NEXT_PUBLIC_ADSTERRA_SKYSCRAPER",
  "NEXT_PUBLIC_ADSTERRA_RECTANGLE",
  "NEXT_PUBLIC_ADSTERRA_BANNER_SMALL",
  "NEXT_PUBLIC_ADSTERRA_NATIVE",
  "NEXT_PUBLIC_ADSTERRA_SOCIAL_BAR",
];

const env = { ...process.env };
for (const file of [".env.production.local", ".env.local", ".env.production", ".env"]) {
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && env[m[1]] === undefined) env[m[1]] = m[2];
  }
}

const missing = REQUIRED.filter((k) => !env[k]);
if (missing.length) {
  console.error(`Refusing to deploy: missing ad config ${missing.join(", ")}.`);
  console.error("Put them in .env.production.local (see README).");
  process.exit(1);
}

// The built HTML must actually contain the units, not just the env file.
const html = existsSync("out/index.html") ? readFileSync("out/index.html", "utf8") : "";
const key = env.NEXT_PUBLIC_ADSTERRA_BANNER_WIDE.split("/").pop();
if (!html.includes(key) || !html.includes("adsbygoogle")) {
  console.error("Refusing to deploy: out/index.html has no ad units. Run `npm run build` first.");
  process.exit(1);
}
console.log("Ad config present in the build.");
