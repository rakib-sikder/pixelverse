import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { BannerBreak, NativeBreak, SmallBannerBreak } from "@/components/ad-break";
import { AnchorAd, AnchorAdSpacer } from "@/components/anchor-ad";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbLd, faqLd, howToLd, pageLabel, webAppLd } from "@/lib/seo";

export type LandingProps = {
  slug: string;
  heading: string;
  intro: string;
  description: string;
  /** Short label used in the breadcrumb. */
  crumb: string;
  /** "Converters" or "Tools" — the middle breadcrumb. */
  section: { name: string; path: string };
  steps: string[];
  sections: { heading: string; body: string[] }[];
  faqs: { q: string; a: string }[];
  related: string[];
  /** The interactive tool. */
  children: ReactNode;
};

/**
 * The template every tool and conversion page shares: breadcrumb, H1 and intro,
 * the tool itself, then the how-to, explainer, FAQ and related links that give
 * the page something to rank with — each mirrored in structured data.
 */
export function Landing(props: LandingProps) {
  const path = `/${props.slug}`;
  const howToName = props.heading;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
          </li>
          <ChevronRight className="size-3" aria-hidden />
          <li>
            <Link href={props.section.path} className="hover:text-foreground">
              {props.section.name}
            </Link>
          </li>
          <ChevronRight className="size-3" aria-hidden />
          <li aria-current="page" className="text-foreground">
            {props.crumb}
          </li>
        </ol>
      </nav>

      <div className="mb-5 space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-4xl">
          {props.heading}
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-pretty text-muted-foreground sm:text-base">
          {props.intro}
        </p>
      </div>

      <BannerBreak className="mb-6" />

      {props.children}

      <BannerBreak className="mt-10" />

      <article className="mx-auto mt-14 max-w-3xl space-y-12">
        <section>
          <h2 className="text-xl font-semibold tracking-tight">How to {lowerFirst(props.heading)}</h2>
          <ol className="mt-4 space-y-3">
            {props.steps.map((step, i) => (
              <li key={step} className="flex gap-3 text-sm text-pretty">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {i + 1}
                </span>
                <span className="pt-0.5 text-muted-foreground">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {props.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-semibold tracking-tight">{section.heading}</h2>
            <div className="mt-3 space-y-3">
              {section.body.map((p) => (
                <p key={p} className="text-sm leading-relaxed text-pretty text-muted-foreground">
                  {p}
                </p>
              ))}
            </div>
          </section>
        ))}

        <section>
          <h2 className="text-xl font-semibold tracking-tight">Frequently asked questions</h2>
          <dl className="mt-4 space-y-6">
            {props.faqs.map((faq) => (
              <div key={faq.q}>
                <dt className="text-sm font-medium">{faq.q}</dt>
                <dd className="mt-1.5 text-sm text-pretty text-muted-foreground">{faq.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        {props.related.length > 0 ? (
          <section>
            <h2 className="text-xl font-semibold tracking-tight">Related tools</h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {props.related.map((slug) => {
                const label = pageLabel(slug);
                if (!label) return null;
                return (
                  <li key={slug}>
                    <Link
                      href={`/${slug}`}
                      className="flex items-center justify-between rounded-lg border border-border px-4 py-3 text-sm transition-colors hover:border-foreground/20 hover:bg-muted/40"
                    >
                      {label}
                      <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </article>

      <SmallBannerBreak className="mt-12" />
      <NativeBreak className="mt-12" />
      <AnchorAdSpacer />
      <AnchorAd />

      <JsonLd
        data={[
          webAppLd({ name: props.heading, description: props.description, path }),
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: props.section.name, path: props.section.path },
            { name: props.crumb, path },
          ]),
          howToLd(howToName, props.steps),
          faqLd(props.faqs),
        ]}
      />
    </main>
  );
}

function lowerFirst(s: string) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
