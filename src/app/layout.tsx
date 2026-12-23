import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SiteFooter } from "@/components/site-footer";
import { SideRail } from "@/components/side-rail";
import { ServiceWorkerCleanup } from "@/components/service-worker-cleanup";
import { SiteHeader } from "@/components/site-header";
import { RAIL_UNITS, SITEWIDE_AD_SRCS } from "@/lib/ads";
import { ADSENSE_CLIENT, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { OG_IMAGE } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  // globals.css reads --font-sans, so bind it here rather than a Geist-specific
  // name; swapping the typeface then touches one line.
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Without this, every canonical and Open Graph URL is relative and search
  // engines are left to infer the origin.
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "Free online image tools that run in your browser: convert JPG, PNG, WebP, AVIF, HEIC, TIFF and more, compress to any KB size, resize, remove backgrounds with AI, rotate, watermark. No upload, no sign-up.",
  applicationName: SITE_NAME,
  keywords: [
    "image converter",
    "compress image",
    "remove background",
    "resize image",
    "heic to jpg",
    "png to jpg",
    "webp to jpg",
    "compress image to 50kb",
    "photo resizer 300x300",
    "free online image tools",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  category: "technology",
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description:
      "Convert, compress, resize and remove backgrounds from images — free, private, entirely in your browser.",
    url: "/",
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: "Free, private image tools that run in your browser.",
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
  // Search Console verification via its HTML-tag method, if configured.
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* AdSense, as on the live site since October. In <head> because that is
            where the site-verification crawler looks for it. */}
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ServiceWorkerCleanup />
        {/* Skyscrapers in the wide-screen side gutters; hidden where there is no
            room. One unit, two iframes. */}
        {RAIL_UNITS.length > 0 && (
          <>
            <SideRail units={RAIL_UNITS} side="left" />
            <SideRail units={RAIL_UNITS} side="right" />
          </>
        )}
        <TooltipProvider delay={200}>
          <SiteHeader />
          {children}
          <SiteFooter />
        </TooltipProvider>
        <Toaster position="bottom-right" />
        <Analytics />

        {/* The social bar floats over the layout and the popunder opens its own
            window, so neither has a slot in the page to sit in. They load after
            hydration so the converter is usable before any of this runs, and
            opt out of Cloudflare Rocket Loader the way Adsterra's own snippets
            do — rewriting them breaks the fill. */}
        {SITEWIDE_AD_SRCS.map((src) => (
          <Script key={src} src={src} strategy="afterInteractive" data-cfasync="false" />
        ))}

      </body>
    </html>
  );
}
