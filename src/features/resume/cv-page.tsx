"use client";

import type { PDFDocumentProxy, RenderTask, TextLayer } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";

type CvPageProps = { pdf: PDFDocumentProxy; pageNumber: number; label: string };

export function CvPage({ pdf, pageNumber, label }: CvPageProps) {
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => setWidth(element.clientWidth), 100);
    });
    observer.observe(element);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const canvasElement = canvas.current;
    const textElement = text.current;
    if (!width || !canvasElement || !textElement) return;

    let cancelled = false;
    let renderTask: RenderTask | undefined;
    let textLayer: TextLayer | undefined;

    async function draw(target: HTMLCanvasElement, textTarget: HTMLDivElement) {
      const [{ TextLayer }, page] = await Promise.all([
        import("pdfjs-dist"),
        pdf.getPage(pageNumber),
      ]);
      if (cancelled) return;

      const scale = width / page.getViewport({ scale: 1 }).width;
      const viewport = page.getViewport({ scale });
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      target.width = Math.floor(viewport.width * pixelRatio);
      target.height = Math.floor(viewport.height * pixelRatio);
      renderTask = page.render({
        canvas: target,
        viewport: page.getViewport({ scale: scale * pixelRatio }),
      });
      await renderTask.promise;
      if (cancelled) return;

      textTarget.replaceChildren();
      textTarget.style.setProperty("--total-scale-factor", String(scale));
      textLayer = new TextLayer({
        textContentSource: page.streamTextContent(),
        container: textTarget,
        viewport,
      });
      await textLayer.render();
    }

    draw(canvasElement, textElement).catch((error: unknown) => {
      // A resize or a page change cancels the drawing in progress.
      if (!cancelled) console.error(error);
    });

    return () => {
      cancelled = true;
      renderTask?.cancel();
      textLayer?.cancel();
    };
  }, [pdf, pageNumber, width]);

  return (
    <section
      ref={container}
      aria-label={label}
      className="relative aspect-[210/297] overflow-hidden bg-raised shadow-raise"
    >
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <div ref={text} className="cv-text-layer" />
    </section>
  );
}
