import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How ImgTo handles your data: images are processed locally in your browser and never uploaded. Information about analytics, advertising and cookies.",
  path: "/privacy-policy",
});

export default function PrivacyPage() {
  return (
    <ProsePage title="Privacy Policy" path="/privacy-policy" updated="23 December 2026">
      <h2>Your images</h2>
      <p>
        Images and other files you open in ImgTo are processed entirely inside your web browser. They
        are not uploaded to our servers or to anyone else&apos;s, and we cannot see them. When you close
        or reload the page they are gone. The only things downloaded to your browser are the site
        itself, the image codecs and, if you use the background remover, the AI model files (from
        Hugging Face&apos;s public CDN); your images are never sent anywhere.
      </p>
      <h2>Advertising</h2>
      <p>
        ImgTo is free because it shows ads. Third-party vendors, including Google (AdSense) and
        Adsterra, use cookies and similar technologies to serve ads based on your prior visits to this
        and other websites. Google&apos;s use of advertising cookies enables it and its partners to serve
        ads based on your visits to this site and/or other sites on the Internet.
      </p>
      <ul>
        <li>
          You may opt out of personalised advertising by visiting{" "}
          <a href="https://adssettings.google.com">Google Ads Settings</a> or{" "}
          <a href="https://www.aboutads.info/choices/">aboutads.info</a>.
        </li>
        <li>
          Read how Google uses data at{" "}
          <a href="https://policies.google.com/technologies/partner-sites">
            policies.google.com/technologies/partner-sites
          </a>
          .
        </li>
      </ul>
      <h2>Analytics and logs</h2>
      <p>
        Our hosting provider (Cloudflare) may keep standard server logs such as IP address, browser
        type and pages requested, for security and aggregate traffic statistics. We do not use these
        to identify individuals.
      </p>
      <h2>Children</h2>
      <p>ImgTo is not directed at children under 13 and does not knowingly collect their data.</p>
      <h2>Changes and contact</h2>
      <p>
        We may update this policy and will change the date above when we do. Questions can be sent
        through the <Link href="/contact">contact page</Link>.
      </p>
    </ProsePage>
  );
}
