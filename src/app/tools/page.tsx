import { BannerBreak, NativeBreak } from "@/components/ad-break";
import { JsonLd } from "@/components/json-ld";
import { ToolGrid } from "@/components/tool-grid";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import { TOOLS } from "@/lib/tools";

export const metadata = pageMetadata({
  title: "All Free Online Image Tools — Compress, Resize, Edit",
  description:
    "Every ImgTo image tool in one place: background remover, image compressor, compress to 20/50/100 KB, resizer, photo and signature resizer, rotate, watermark, filters and more. Free and private.",
  path: "/tools",
  absoluteTitle: true,
});

export default function ToolsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Free online image tools</h1>
      <p className="mt-2 max-w-2xl text-sm text-pretty text-muted-foreground">
        Pick a job and the tool opens set up for it. Every tool runs in your browser — no upload, no
        account, no watermark.
      </p>
      <BannerBreak className="my-8" />
      <ToolGrid headingLevel="h2" />
      <NativeBreak className="mt-16" />
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Image tools", path: "/tools" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: TOOLS.map((t, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: t.name,
              url: absoluteUrl(`/${t.slug}`),
            })),
          },
        ]}
      />
    </main>
  );
}
