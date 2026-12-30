import type { ReactNode } from "react";
import { RootDocument } from "@/components/layout/root-document";
import { siteMetadata, siteViewport } from "@/lib/metadata";

export const generateMetadata = () => siteMetadata("lo");
export const viewport = siteViewport;

/** The Lao site and the admin page. */
export default function LaoLayout({ children }: { children: ReactNode }) {
  return <RootDocument lang="lo">{children}</RootDocument>;
}
