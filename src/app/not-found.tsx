import Link from "next/link";
import type { Metadata } from "next";
import { ToolGrid } from "@/components/tool-grid";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        That page does not exist. Try one of the tools below or go back to the{" "}
        <Link href="/" className="underline">
          home page
        </Link>
        .
      </p>
      <div className="mt-10">
        <ToolGrid headingLevel="h2" />
      </div>
    </main>
  );
}
