import type { Metadata } from "next";
import { MissingPage } from "@/components/layout/missing-page";
import { getText } from "@/i18n/text";

export const metadata: Metadata = { title: getText("en").notFound.title };

export default function NotFound() {
  return <MissingPage lang="en" />;
}
