"use client";

import { useEffect, useState } from "react";
import { sections, type SectionId } from "@/data/navigation";

/** The section crossing the upper part of the screen, or null above the first. */
export function useActiveSection(enabled: boolean): SectionId | null {
  const [active, setActive] = useState<SectionId | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const visible = new Set<string>();
    const update = () => {
      const atEnd =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const current = atEnd
        ? sections.at(-1)
        : sections.findLast(({ id }) => visible.has(id));
      setActive(current?.id ?? null);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) visible.add(target.id);
          else visible.delete(target.id);
        }
        update();
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );

    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    window.addEventListener("scrollend", update);

    return () => {
      observer.disconnect();
      window.removeEventListener("scrollend", update);
    };
  }, [enabled]);

  return enabled ? active : null;
}
