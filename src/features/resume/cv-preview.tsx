"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useState } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { CvPage } from "@/features/resume/cv-page";
import { PagePlaceholder, type PreviewText } from "@/features/resume/cv-preview-loader";
import { fill } from "@/i18n/text";
import "./cv-text-layer.css";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; pdf: PDFDocumentProxy };

/** Draws the downloadable PDF itself, so the preview and the file always match. */
export function CvPreview({ file, text }: { file: string; text: PreviewText }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => Promise<void>) | undefined;

    async function load() {
      const pdfjs = await import("pdfjs-dist");
      if (cancelled) return;
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const task = pdfjs.getDocument({ url: file });
      destroy = () => task.destroy();
      const pdf = await task.promise;
      if (!cancelled) setState({ status: "ready", pdf });
    }

    load().catch(() => {
      if (!cancelled) setState({ status: "error" });
    });

    return () => {
      cancelled = true;
      void destroy?.();
    };
  }, [file, attempt]);

  if (state.status === "loading") return <PagePlaceholder message={text.loading} />;

  if (state.status === "error") {
    return (
      <div role="alert" className="bg-raised p-8 shadow-raise">
        <p className="mb-5">{text.failed}</p>
        <button
          type="button"
          className={buttonStyles("primary")}
          onClick={() => {
            setState({ status: "loading" });
            setAttempt((value) => value + 1);
          }}
        >
          {text.retry}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Array.from({ length: state.pdf.numPages }, (_, index) => (
        <CvPage
          key={index}
          pdf={state.pdf}
          pageNumber={index + 1}
          label={fill(text.pageLabel, { page: index + 1, total: state.pdf.numPages })}
        />
      ))}
    </div>
  );
}
