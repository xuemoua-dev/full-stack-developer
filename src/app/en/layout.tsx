import type { ReactNode } from "react";
import { RootDocument } from "@/components/layout/root-document";
import { SiteShell } from "@/components/layout/site-shell";
import { siteMetadata, siteViewport } from "@/lib/metadata";

export const generateMetadata = () => siteMetadata("en");
export const viewport = siteViewport;

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return (
    <RootDocument lang="en">
      <SiteShell lang="en">{children}</SiteShell>
    </RootDocument>
  );
}
