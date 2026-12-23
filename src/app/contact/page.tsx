import { ProsePage } from "@/components/prose-page";
import { pageMetadata } from "@/lib/seo";
import { REPO_URL } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Report a problem, request a feature or get in touch with ImgTo.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <ProsePage title="Contact" path="/contact">
      <p>
        Found a bug, a file that will not convert, or have an idea for a new tool? Open an issue on{" "}
        <a href={`${REPO_URL}/issues`}>GitHub</a> — it is the fastest way to reach us and lets others
        with the same problem follow along.
      </p>
      <p>
        Please do not attach private images to public issues. Describing the file type, size and the
        message you saw is usually enough.
      </p>
    </ProsePage>
  );
}
