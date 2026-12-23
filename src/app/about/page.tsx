import { ProsePage } from "@/components/prose-page";
import { pageMetadata } from "@/lib/seo";
import { PDF_SITE_URL, REPO_URL } from "@/lib/site";

export const metadata = pageMetadata({
  title: "About ImgTo",
  description: "ImgTo is a free, open-source set of image tools that run entirely in your browser, so your photos are never uploaded.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <ProsePage title="About ImgTo" path="/about">
      <p>
        ImgTo is a free collection of everyday image tools — converter, compressor, resizer, AI
        background remover and simple editor — built around one rule: your images should not have to
        leave your device to be edited.
      </p>
      <h2>How it works</h2>
      <p>
        The codecs that image servers run (MozJPEG, libwebp, libavif, libjxl, libheif, oxipng) are
        compiled to WebAssembly and run in a pool of background workers in your browser. The
        background remover uses an open-licence AI segmentation model executed with ONNX Runtime Web.
        The site itself is a set of static files; there is no server that could receive your images.
      </p>
      <h2>Open source</h2>
      <p>
        The source code is public on <a href={REPO_URL}>GitHub</a>, so anyone can verify that files
        are processed locally.
      </p>
      <h2>Sister site</h2>
      <p>
        Need to work with PDFs? <a href={PDF_SITE_URL}>PDF Shrink</a> compresses, merges, splits and
        converts PDFs in the browser in the same private way.
      </p>
    </ProsePage>
  );
}
