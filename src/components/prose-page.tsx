import type { ReactNode } from "react";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbLd } from "@/lib/seo";

/** Plain long-form page shell for About, Privacy, Terms and Contact. */
export function ProsePage({
  title,
  path,
  updated,
  children,
}: {
  title: string;
  path: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {updated ? <p className="mt-2 text-xs text-muted-foreground">Last updated {updated}</p> : null}
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc">
        {children}
      </div>
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: title, path },
        ])}
      />
    </main>
  );
}
