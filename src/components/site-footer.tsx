import Link from "next/link";
import { CONVERSIONS } from "@/lib/conversions";
import { STATIC_PAGES } from "@/lib/seo";
import { PDF_SITE_URL, SITE_NAME } from "@/lib/site";
import { CATEGORY_LABELS, TOOLS, type ToolCategory } from "@/lib/tools";

const linkClass = "text-muted-foreground transition-colors hover:text-foreground";

/**
 * The footer links every page from every page — the cheapest way to make sure
 * a crawler reaches each of them through the site rather than only the sitemap.
 */
export function SiteFooter() {
  const categories = Object.keys(CATEGORY_LABELS) as ToolCategory[];

  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <FooterHeading>Image tools</FooterHeading>
            <ul className="space-y-2 text-sm">
              {categories.flatMap((cat) =>
                TOOLS.filter((t) => t.category === cat).map((t) => (
                  <li key={t.slug}>
                    <Link href={`/${t.slug}`} className={linkClass}>
                      {t.name}
                    </Link>
                  </li>
                )),
              )}
            </ul>
          </div>

          <div className="sm:col-span-1 lg:col-span-2">
            <FooterHeading>Image converters</FooterHeading>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {CONVERSIONS.map((c) => (
                <li key={c.slug}>
                  <Link href={`/${c.slug}`} className={linkClass}>
                    {c.fromLabel} to {c.toLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <FooterHeading>{SITE_NAME}</FooterHeading>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/tools" className={linkClass}>
                  All image tools
                </Link>
              </li>
              <li>
                <Link href="/image-converter" className={linkClass}>
                  Image converter
                </Link>
              </li>
              {STATIC_PAGES.map((p) => (
                <li key={p.path}>
                  <Link href={p.path} className={linkClass}>
                    {p.name}
                  </Link>
                </li>
              ))}
              <li>
                <a href={PDF_SITE_URL} className={linkClass}>
                  Free PDF tools (compress, merge, split)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-10 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          Every tool runs locally in your browser using WebAssembly. Your files are never uploaded.
          © {new Date().getFullYear()} {SITE_NAME}
        </p>
      </div>
    </footer>
  );
}

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
      {children}
    </h2>
  );
}
