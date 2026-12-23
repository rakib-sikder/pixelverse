import { BgRemover } from "@/components/bg-remover";
import { Landing } from "@/components/landing";
import { pageMetadata } from "@/lib/seo";
import { toolBySlug } from "@/lib/tools";

const tool = toolBySlug("remove-background")!;

export const metadata = pageMetadata({
  title: tool.title,
  description: tool.description,
  path: `/${tool.slug}`,
  absoluteTitle: true,
});

export default function RemoveBackgroundPage() {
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
      <BgRemover />
    </Landing>
  );
}
