"use client";

import { useEffect, useRef, type ReactNode } from "react";

type SceneRootProps = {
  photo: { src: string; width: number; height: number };
  word: string;
  children: ReactNode;
};

/**
 * Puts the 3D canvas behind the sections it wraps. The page is complete without
 * it: the photo, the flat logos and the line drawings show until the scene is
 * ready, and stay when the visitor prefers less motion or has no WebGL.
 */
export function SceneRoot({ photo, word, children }: SceneRootProps) {
  const root = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const { src, width, height } = photo;

  useEffect(() => {
    const element = root.current;
    const canvasHolder = holder.current;
    if (!element || !canvasHolder) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let run = 0;

    const stop = () => {
      run += 1;
      dispose?.();
      dispose = undefined;
      canvasHolder.replaceChildren();
      delete element.dataset.scene;
    };

    const start = async () => {
      const current = (run += 1);
      // A disposed canvas cannot be used again, so each start gets a new one.
      const canvas = document.createElement("canvas");
      canvas.className = "scene-canvas";
      try {
        const { createStage } = await import("@/features/scene/stage");
        if (current !== run) return;
        canvasHolder.replaceChildren(canvas);
        const end = await createStage({
          root: element,
          canvas,
          photo: { src, width, height },
          word,
          onReady: () => { if (current === run) element.dataset.scene = "on"; },
          onLost: () => { if (current === run) stop(); },
        });
        if (current === run) dispose = end;
        else end();
      } catch {
        // No WebGL, or the files did not load. The flat page stays.
        if (current === run) stop();
      }
    };

    const onChange = () => (calm.matches ? stop() : void start());
    onChange();
    calm.addEventListener("change", onChange);
    return () => {
      calm.removeEventListener("change", onChange);
      stop();
    };
  }, [src, width, height, word]);

  return (
    <div ref={root} className="scene group/scene relative">
      <div ref={holder} aria-hidden="true" className="scene-holder" />
      {children}
    </div>
  );
}
