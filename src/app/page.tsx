import type { Metadata } from "next";
import { BannerBreak, NativeBreak, SmallBannerBreak } from "@/components/ad-break";
import { AnchorAd, AnchorAdSpacer } from "@/components/anchor-ad";
import { Converter } from "@/components/converter";
import { JsonLd } from "@/components/json-ld";
import { ConversionGrid, ToolGrid } from "@/components/tool-grid";
import { faqLd, siteLd, webAppLd } from "@/lib/seo";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} — ${SITE_TAGLINE}` },
  alternates: { canonical: "/" },
};

const FAQS = [
  {
    q: "Is ImgTo really free?",
    a: "Yes. Every tool is free with no sign-up, no watermark and no daily limit. The site is supported by ads.",
  },
  {
    q: "Are my images uploaded to a server?",
    a: "No. Conversion, compression, resizing and even AI background removal run inside your browser using WebAssembly. Your files never leave your device, which also means there is no file size limit.",
  },
  {
    q: "Which formats can I convert?",
    a: "You can open JPEG/JPG, JFIF, PNG, WebP, AVIF, JPEG XL, HEIC/HEIF (iPhone), GIF, BMP, TIFF, ICO and SVG, and save as JPG, PNG, WebP, AVIF, JPEG XL, GIF, BMP, TIFF or ICO.",
  },
  {
    q: "How do I reduce a photo to 50 KB or 100 KB?",
    a: "Use Compress to 50 KB / 100 KB, or turn on Target file size in the settings and enter any limit. ImgTo finds the best quality that fits automatically.",
  },
  {
    q: "Can I convert many images at once?",
    a: "Yes. Drop a whole folder; images are processed in parallel on all your CPU cores and can be downloaded together as a ZIP.",
  },
  {
    q: "Does it work on my phone?",
    a: "Yes, ImgTo works in any modern mobile browser on Android and iPhone, including converting HEIC photos straight from the camera roll.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:py-6">
      <div className="mb-4 space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          Free online image converter, compressor &amp; editor
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-pretty text-muted-foreground">
          Convert JPG, PNG, WebP, AVIF, HEIC and more, compress to any KB size, resize, and remove
          backgrounds with AI — all in your browser, with no upload and no size limit.
        </p>
      </div>

      {/* The one slot a visitor sees without scrolling, on a laptop and on a phone. */}
      <BannerBreak className="mb-6" />

      <Converter afterResults={<BannerBreak className="mt-4" />} />

      <BannerBreak className="mt-8" />

      <section className="mt-16" aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="text-xl font-semibold tracking-tight">
          Popular image tools
        </h2>
        <p className="mt-2 mb-6 max-w-xl text-sm text-pretty text-muted-foreground">
          Each tool opens the converter already set up for the job.
        </p>
        <ToolGrid />
      </section>

      <section className="mt-16" aria-labelledby="conversions-heading">
        <h2 id="conversions-heading" className="text-xl font-semibold tracking-tight">
          Image format converters
        </h2>
        <p className="mt-2 mb-6 max-w-xl text-sm text-pretty text-muted-foreground">
          Each one opens the converter already set to that format, with notes on what the change
          costs and what it keeps.
        </p>
        <ConversionGrid />
      </section>

      <SmallBannerBreak className="mt-10" />

      <article className="mx-auto mt-16 max-w-3xl space-y-10 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="mb-3 text-xl font-semibold tracking-tight text-foreground">
            Private image tools that run on your device
          </h2>
          <p>
            Most free image converters upload your photo to a server, process it there and keep a
            copy. For a holiday picture that is merely rude; for a passport scan, a signed contract or
            a medical image it is a data leak. ImgTo compiles the same professional codecs — MozJPEG,
            libwebp, libavif, libjxl, libheif and oxipng — to WebAssembly and runs them in your
            browser, so the file never leaves your phone or computer.
          </p>
          <p className="mt-3">
            Because nothing is uploaded there is also no file-size cap and no waiting in a queue:
            conversions run in parallel on every core of your CPU.
          </p>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-semibold tracking-tight text-foreground">
            Everything you need for everyday images
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-foreground">Convert</strong> iPhone HEIC to JPG, WebP to JPG or
              PNG, PNG to WebP/AVIF, SVG to PNG, TIFF, BMP and ICO.
            </li>
            <li>
              <strong className="text-foreground">Compress</strong> by quality or to an exact size —
              20 KB, 50 KB, 100 KB, 200 KB or any number you type.
            </li>
            <li>
              <strong className="text-foreground">Resize</strong> by pixels or percent, crop to fill,
              and make 300×300 applicant photos and 300×80 signatures for job forms.
            </li>
            <li>
              <strong className="text-foreground">Remove backgrounds</strong> with an AI model that
              runs locally — transparent PNG or white background in seconds.
            </li>
            <li>
              <strong className="text-foreground">Edit</strong>: rotate, mirror, black &amp; white,
              blur, sharpen, brightness/contrast and text watermarks, in batch.
            </li>
          </ul>
        </section>
        <section>
          <h2 className="mb-4 text-xl font-semibold tracking-tight text-foreground">
            Frequently asked questions
          </h2>
          <dl className="space-y-6">
            {FAQS.map((faq) => (
              <div key={faq.q}>
                <dt className="font-medium text-foreground">{faq.q}</dt>
                <dd className="mt-1.5">{faq.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>

      {/* One native per page — the loader fills a container keyed by the unit id. */}
      <NativeBreak className="mt-16" />

      <AnchorAdSpacer />
      <AnchorAd />

      <JsonLd
        data={[
          ...siteLd(),
          webAppLd({
            name: `${SITE_NAME} image converter`,
            description:
              "Free in-browser image converter, compressor, resizer and AI background remover. Files are never uploaded.",
            path: "/",
          }),
          faqLd(FAQS),
        ]}
      />
    </main>
  );
}
