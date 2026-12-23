import { ProsePage } from "@/components/prose-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of Use",
  description: "Terms of use for ImgTo's free in-browser image tools.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <ProsePage title="Terms of Use" path="/terms" updated="23 December 2026">
      <p>By using ImgTo you agree to these terms.</p>
      <h2>The service</h2>
      <p>
        ImgTo provides free tools that process images in your browser. The tools are provided “as is”
        without warranties of any kind. Always keep a copy of your original files.
      </p>
      <h2>Your content</h2>
      <p>
        You keep all rights to the images you process. Because processing happens on your device, we
        never receive or store them. You are responsible for having the right to edit the images you
        use.
      </p>
      <h2>Acceptable use</h2>
      <p>
        Do not use ImgTo to break the law, to infringe others&apos; rights, or to interfere with the
        website or its advertising.
      </p>
      <h2>Liability</h2>
      <p>
        To the extent permitted by law, ImgTo is not liable for any loss arising from use of the
        tools, including loss of data or rejected uploads. Requirements such as photo sizes for
        application forms are provided as a convenience; always check the official instructions.
      </p>
    </ProsePage>
  );
}
