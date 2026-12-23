import { describe, expect, it } from "vitest";
import { CONVERSIONS } from "./conversions";
import { FORMATS } from "./formats";
import { pageLabel } from "./seo";
import { TOOLS } from "./tools";
import { decodeBase64Image, snippet } from "@/components/base64-tool";

const all = [...CONVERSIONS, ...TOOLS];

describe("landing pages", () => {
  it("have unique slugs", () => {
    const slugs = all.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("have unique titles and descriptions", () => {
    expect(new Set(all.map((p) => p.title)).size).toBe(all.length);
    expect(new Set(all.map((p) => p.description)).size).toBe(all.length);
  });

  it.each(all.map((p) => [p.slug, p] as const))("%s has search-friendly title and description", (_, p) => {
    expect(p.title.length).toBeLessThanOrEqual(65);
    expect(p.description.length).toBeGreaterThanOrEqual(90);
    expect(p.description.length).toBeLessThanOrEqual(170);
    expect(p.faqs.length).toBeGreaterThanOrEqual(2);
  });

  it.each(CONVERSIONS.map((c) => [c.slug, c] as const))("%s is a pairing the engine can do", (_, c) => {
    expect(FORMATS[c.from].decoder).not.toBeNull();
    expect(FORMATS[c.to].encoder).not.toBeNull();
  });

  it.each(TOOLS.map((t) => [t.slug, t] as const))("%s links only to pages that exist", (_, t) => {
    for (const slug of t.related) expect(pageLabel(slug), slug).toBeDefined();
    if (t.preset?.target) expect(FORMATS[t.preset.target].encoder).not.toBeNull();
  });
});

describe("base64 tool", () => {
  const uri = "data:image/png;base64,iVBORw0KGgo=";

  it("builds every snippet from one data URI", () => {
    expect(snippet(uri, "base64")).toBe("iVBORw0KGgo=");
    expect(snippet(uri, "html", 'a"b.png')).toBe(`<img src="${uri}" alt="ab.png" />`);
    expect(snippet(uri, "css")).toBe(`background-image: url("${uri}");`);
  });

  it("decodes data URIs, bare base64 and CSS url()", async () => {
    for (const input of [uri, "iVBORw0KGgo=", `url("${uri}");`]) {
      const { blob, mime } = decodeBase64Image(input);
      expect(mime).toBe("image/png");
      const bytes = new Uint8Array(await blob.arrayBuffer());
      expect([...bytes.slice(1, 4)]).toEqual([0x50, 0x4e, 0x47]);
    }
  });
});
