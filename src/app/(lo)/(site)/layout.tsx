import type { ReactNode } from "react";
import { SiteShell } from "@/components/layout/site-shell";

export default function LaoSiteLayout({ children }: { children: ReactNode }) {
  return <SiteShell lang="lo">{children}</SiteShell>;
}
