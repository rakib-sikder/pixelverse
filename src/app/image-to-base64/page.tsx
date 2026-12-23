import { Base64Tool } from "@/components/base64-tool";
import { Landing } from "@/components/landing";
import { pageMetadata } from "@/lib/seo";
import { toolBySlug } from "@/lib/tools";

const tool = toolBySlug("image-to-base64")!;

export const metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: `/${tool.slug}`,
  absoluteTitle: true,
});

export default function ImageToBase64Page() {
  return (
    <Landing
      slug={tool.slug}
      heading={tool.heading}
      intro={tool.intro}
      description={tool.description}
      crumb={tool.name}
      section={{ name: "Image tools", path: "/tools" }}
      steps={tool.steps}
      sections={tool.sections}
      faqs={tool.faqs}
      related={tool.related}
    >
      <Base64Tool />
    </Landing>
  );
}
