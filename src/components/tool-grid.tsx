import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CONVERSIONS } from "@/lib/conversions";
import { CATEGORY_LABELS, TOOLS, type ToolCategory } from "@/lib/tools";

export function ToolGrid({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const categories = Object.keys(CATEGORY_LABELS) as ToolCategory[];
  return (
    <div className="space-y-8">
      {categories.map((cat) => (
        <div key={cat}>
          <H className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            {CATEGORY_LABELS[cat]}
          </H>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.filter((t) => t.category === cat).map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/${t.slug}`}
                  className="group flex h-full flex-col gap-1 rounded-lg border border-border px-4 py-3 transition-colors hover:border-foreground/20 hover:bg-muted/40"
                >
                  <span className="flex items-center justify-between text-sm font-medium">
                    {t.name}
                    <ArrowRight
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                  <span className="text-xs text-muted-foreground">{t.blurb}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function ConversionGrid() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CONVERSIONS.map((c) => (
        <li key={c.slug}>
          <Link
            href={`/${c.slug}`}
            className="group flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 transition-colors hover:border-foreground/20 hover:bg-muted/40"
          >
            <span className="text-sm font-medium">
              {c.fromLabel} <span className="text-muted-foreground">to</span> {c.toLabel}
            </span>
            <ArrowRight
              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
