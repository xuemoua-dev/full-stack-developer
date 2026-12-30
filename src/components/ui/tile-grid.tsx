"use client";

import type { PointerEvent, ReactNode } from "react";

const MAX_LEAN = 5;

function tileAt(target: EventTarget | null) {
  return target instanceof Element ? target.closest<HTMLElement>(".tile") : null;
}

/** Tells the tile under the pointer where the light falls and how far to lean. */
function followPointer(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const tile = tileAt(event.target);
  if (!tile) return;
  const box = tile.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  tile.style.setProperty("--mx", `${x}px`);
  tile.style.setProperty("--my", `${y}px`);
  tile.style.setProperty("--lean-x", `${(0.5 - y / box.height) * MAX_LEAN}deg`);
  tile.style.setProperty("--lean-y", `${(x / box.width - 0.5) * MAX_LEAN}deg`);
}

function release(event: PointerEvent<HTMLDivElement>) {
  const tile = tileAt(event.target);
  if (!tile || tile === tileAt(event.relatedTarget)) return;
  tile.style.removeProperty("--lean-x");
  tile.style.removeProperty("--lean-y");
}

export function TileGrid({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div onPointerMove={followPointer} onPointerOut={release} className={className}>
      {children}
    </div>
  );
}
