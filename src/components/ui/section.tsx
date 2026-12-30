import type { ReactNode } from "react";
import type { SectionId } from "@/data/navigation";
import { cn } from "@/utils/cn";

type SectionProps = {
  id: SectionId;
  title: string;
  children: ReactNode;
  className?: string;
  /** Set when 3D objects lie over this section. The canvas then runs here. */
  scene?: boolean;
};

export function Section({ id, title, children, className, scene = false }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-stage={scene ? "under" : undefined}
      className={cn("px-3 py-14 sm:px-8 sm:py-20 lg:py-24", className)}
    >
      <div className="mx-auto max-w-7xl">
        <h2
          id={`${id}-title`}
          className="mb-8 px-2 text-4xl font-bold leading-tight sm:px-0 sm:text-5xl lg:mb-12 lg:text-6xl"
        >
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
