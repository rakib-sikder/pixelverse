import { BannerBreak, NativeBreak } from "@/components/ad-break";
import { Converter } from "@/components/converter";
import { JsonLd } from "@/components/json-ld";
import { ConversionGrid } from "@/components/tool-grid";
import { breadcrumbLd, pageMetadata, webAppLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Image Converter — Convert to JPG, PNG, WebP, AVIF Free",
  description:
    "Free online image converter for JPG, PNG, WebP, AVIF, HEIC, JPEG XL, GIF, BMP, TIFF, ICO and SVG. Batch convert in your browser with no upload and no size limit.",
  path: "/image-converter",
  absoluteTitle: true,
});

export default function ImageConverterPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <div className="mb-6 space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Image converter</h1>
        <p className="mx-auto max-w-2xl text-sm text-pretty text-muted-foreground">
          Drop any image and choose the format you need. Twelve input formats, nine output formats,
          all converted locally in your browser.
        </p>
      </div>
      <BannerBreak className="mb-6" />
      <Converter afterResults={<BannerBreak className="mt-4" />} />
      <section className="mt-16">
        <h2 className="mb-6 text-xl font-semibold tracking-tight">Popular conversions</h2>
        <ConversionGrid />
      </section>
      <NativeBreak className="mt-16" />
      <JsonLd
        data={[
          webAppLd({
            name: "ImgTo image converter",
            description: "Convert images between 12 formats in your browser.",
            path: "/image-converter",
          }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Image converter", path: "/image-converter" },
          ]),
        ]}
      />
    </main>
  );
}
