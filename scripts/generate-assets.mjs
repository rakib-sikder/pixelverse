// Generates the icon set and the social card into public/. Run by hand when the
// brand changes (`node scripts/generate-assets.mjs`) and commit the output —
// the OG card renders text, and fonts differ between machines.
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const BRAND = "#4f46e5";
const glyph = (stroke) => `
  <rect x="2.5" y="2.5" width="19" height="19" rx="5" stroke="${stroke}" stroke-width="1.6" fill="none"/>
  <circle cx="9" cy="9" r="1.9" fill="${stroke}"/>
  <path d="M4 17.5 9.4 12l3.3 3.4L16.2 11l4 5.2" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;

const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="${BRAND}"/>
  <g transform="translate(4 4)">${glyph("#fff")}</g>
</svg>`;
writeFileSync("public/icon.svg", iconSvg);

const png = (size, svg = iconSvg) => sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();

writeFileSync("public/icon-192.png", await png(192));
writeFileSync("public/icon-512.png", await png(512));
// Apple ignores transparency and rounds corners itself, so a full-bleed square.
const appleSvg = iconSvg.replace('rx="7"', 'rx="0"');
writeFileSync("public/apple-touch-icon.png", await png(180, appleSvg));
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${BRAND}"/><g transform="translate(8 8)">${glyph("#fff")}</g></svg>`;
writeFileSync("public/icon-maskable-512.png", await png(512, maskable));

// favicon.ico with PNG-compressed 16/32/48 entries.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => png(s)));
const header = Buffer.alloc(6 + sizes.length * 16);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const at = 6 + i * 16;
  header.writeUInt8(s, at);
  header.writeUInt8(s, at + 1);
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(pngs[i].length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += pngs[i].length;
});
writeFileSync("public/favicon.ico", Buffer.concat([header, ...pngs]));

const chips = ["HEIC → JPG", "Compress to 50 KB", "Remove background", "Resize"];
let x = 80;
const chipSvg = chips
  .map((label) => {
    const w = label.length * 13 + 44;
    const out = `<rect x="${x}" y="440" width="${w}" height="52" rx="26" fill="#ffffff" fill-opacity="0.12"/><text x="${x + w / 2}" y="474" font-size="24" fill="#fff" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif">${label}</text>`;
    x += w + 14;
    return out;
  })
  .join("");
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#312e81"/><stop offset="1" stop-color="${BRAND}"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <g transform="translate(80 90) scale(3.6)">${glyph("#fff")}</g>
  <text x="190" y="155" font-size="64" font-weight="700" fill="#fff" font-family="Segoe UI, Arial, sans-serif">ImgTo</text>
  <text x="80" y="290" font-size="58" font-weight="700" fill="#fff" font-family="Segoe UI, Arial, sans-serif">Free image converter,</text>
  <text x="80" y="360" font-size="58" font-weight="700" fill="#fff" font-family="Segoe UI, Arial, sans-serif">compressor &amp; background remover</text>
  <text x="80" y="410" font-size="28" fill="#c7d2fe" font-family="Segoe UI, Arial, sans-serif">Runs in your browser — your images are never uploaded.</text>
  ${chipSvg}
  <text x="1120" y="580" font-size="28" fill="#c7d2fe" text-anchor="end" font-family="Segoe UI, Arial, sans-serif">imgto.online</text>
</svg>`;
writeFileSync("public/og.png", await sharp(Buffer.from(og)).png().toBuffer());
console.log("assets written");
