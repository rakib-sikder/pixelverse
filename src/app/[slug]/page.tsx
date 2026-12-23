import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Converter } from "@/components/converter";
import { Landing } from "@/components/landing";
import { CONVERSIONS, conversionBySlug, type Conversion } from "@/lib/conversions";
import { pageMetadata } from "@/lib/seo";
import { TEMPLATE_TOOLS, type Tool } from "@/lib/tools";
import { BannerBreak } from "@/components/ad-break";

/**
 * Every conversion page ("heic-to-jpg") and every converter-based tool page
 * ("compress-image-to-50kb") lives at the root. Custom tools (background
 * remover, base64) have their own folders, which take precedence over this
 * dynamic segment.
 */
export function generateStaticParams() {
  return [...CONVERSIONS.map((c) => c.slug), ...TEMPLATE_TOOLS.map((t) => t.slug)].map((slug) => ({
    slug,
  }));
}

/** Unknown paths are a real 404, not a conversion page for a made-up pair. */
export const dynamicParams = false;

type Resolved = { kind: "conversion"; page: Conversion } | { kind: "tool"; page: Tool };

function resolve(slug: string): Resolved | null {
  const conversion = conversionBySlug(slug);
  if (conversion) return { kind: "conversion", page: conversion };
  const tool = TEMPLATE_TOOLS.find((t) => t.slug === slug);
  return tool ? { kind: "tool", page: tool } : null;
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = resolve(slug);
  if (!found) return {};
  return pageMetadata({
    title: found.page.title,
    description: found.page.description,
    path: `/${slug}`,
    absoluteTitle: true,
  });
}

export default async function SlugPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const found = resolve(slug);
  if (!found) notFound();

  if (found.kind === "tool") {
    const t = found.page;
    return (
      <Landing
        slug={t.slug}
        heading={t.heading}
        intro={t.intro}
        description={t.description}
        crumb={t.name}
        section={{ name: "Image tools", path: "/tools" }}
        steps={t.steps}
        sections={t.sections}
        faqs={t.faqs}
        related={t.related}
      >
        <Converter preset={t.preset} focus={t.focus} afterResults={<BannerBreak className="mt-4" />} />
      </Landing>
    );
  }

  const c = found.page;
  const others = CONVERSIONS.filter(
    (o) => o.slug !== c.slug && (o.from === c.from || o.to === c.to),
  ).slice(0, 4);

  return (
    <Landing
      slug={c.slug}
      heading={c.heading}
      intro={c.intro}
      description={c.description}
      crumb={`${c.fromLabel} to ${c.toLabel}`}
      section={{ name: "Image converter", path: "/image-converter" }}
      steps={[
        `Drop, paste or choose your ${c.fromLabel} files — as many as you like.`,
        `The output is already set to ${c.toLabel}. Adjust quality, size or edits if you want.`,
        `Press Convert, then download each ${c.toLabel} or all of them as a ZIP.`,
      ]}
      sections={[{ heading: "What changes, and what stays the same", body: c.notes }]}
      faqs={[
        ...c.faqs,
        {
          q: `Is it safe to convert ${c.fromLabel} to ${c.toLabel} here?`,
          a: "Yes. The conversion runs inside your browser with WebAssembly, so your files are never uploaded to any server.",
        },
      ]}
      related={[...others.map((o) => o.slug), "compress-image", "resize-image"]}
    >
      <Converter target={c.to} afterResults={<BannerBreak className="mt-4" />} />
    </Landing>
  );
}
