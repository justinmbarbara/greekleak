import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default function Contact() {
  return (
    <ProsePage title="Contact">
      <p>For content concerns, use the Report link on the post or reply. It reaches moderators fastest.</p>
      <p>
        For legal notices, takedown requests, press, advertising or adding your university:{" "}
        <a className="link" href={`mailto:${siteConfig.contactEmail}`}>
          {siteConfig.contactEmail}
        </a>
      </p>
    </ProsePage>
  );
}
