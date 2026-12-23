import type { MetadataRoute } from "next";
import { CONVERSIONS } from "@/lib/conversions";
import { STATIC_PAGES } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entry = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly") => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency,
    priority,
    images: path === "/" ? [`${SITE_URL}/og.png`] : undefined,
  });

  return [
    entry("/", 1, "weekly"),
    entry("/tools", 0.9, "weekly"),
    entry("/image-converter", 0.9, "weekly"),
    // Task pages carry the bigger search volume, so they sit just above the
    // format pairs.
    ...TOOLS.map((t) => entry(`/${t.slug}`, 0.85, "monthly")),
    ...CONVERSIONS.map((c) => entry(`/${c.slug}`, 0.8, "monthly")),
    ...STATIC_PAGES.map((p) => entry(p.path, 0.3, "yearly")),
  ];
}
