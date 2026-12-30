"use client";

import dynamic from "next/dynamic";
import type { UiText } from "@/i18n/text";

export type PreviewText = Pick<UiText["cv"], "loading" | "failed" | "retry" | "pageLabel">;

/** Loads pdf.js only on the CV page, after the page itself is ready. */
export const CvPreviewLoader = dynamic(
  () => import("@/features/resume/cv-preview").then((module) => module.CvPreview),
  { ssr: false, loading: () => <PagePlaceholder /> },
);

/** An empty page. The message comes once the preview itself has loaded. */
export function PagePlaceholder({ message }: { message?: string }) {
  return (
    <div className="grid aspect-[210/297] place-items-center bg-raised shadow-raise">
      <p role="status" className="text-soft">{message}</p>
    </div>
  );
}
