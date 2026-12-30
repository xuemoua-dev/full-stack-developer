import { TechIcon } from "@/components/ui/tech-icon";
import type { Project } from "@/types/portfolio";

/** Line drawings of what each project was. They show no real interface. */
const shapes: Record<Exclude<Project["drawing"], "stack">, string[]> = {
  device: [
    "M155 20h90a18 18 0 0 1 18 18v164a18 18 0 0 1-18 18h-90a18 18 0 0 1-18-18V38a18 18 0 0 1 18-18Z",
    "M184 36h32M156 62h88v52h-88zM156 130h88M156 148h60M156 184h88v18h-88z",
    "M100 60a92 92 0 0 0 0 120M300 60a92 92 0 0 1 0 120M68 40a126 126 0 0 0 0 160M332 40a126 126 0 0 1 0 160",
  ],
  page: [
    "M70 24h260v192H70z",
    "M70 58h260M90 41h44M262 41h48M90 82h104M90 100h78M90 130h48M214 80h96v64h-96z",
    "M90 168h62v30H90zM169 168h62v30h-62zM248 168h62v30h-62z",
  ],
  network: [
    "M200 98a22 22 0 1 0 0 44 22 22 0 0 0 0-44Z",
    "M200 98V54M181 131l-62 44M219 131l62 44M178 114l-84-28M222 114l84-28M112 182h176",
    "M186 26h28v28h-28zM84 168h28v28H84zM288 168h28v28h-28zM66 66h28v28H66zM306 66h28v28h-28z",
  ],
};

export function ProjectDrawing({ drawing, technologies }: Pick<Project, "drawing" | "technologies">) {
  if (drawing === "stack") {
    const chips = technologies.filter((name) => name !== "TypeScript");
    return (
      <div aria-hidden="true" className="flex w-full max-w-md flex-col items-stretch gap-3 text-ink">
        <div className="grid grid-cols-2 gap-3">
          {chips.slice(0, 2).map((name) => <Chip key={name} name={name} />)}
        </div>
        {technologies.includes("TypeScript") && <Chip name="TypeScript" filled />}
        {chips.slice(2).map((name) => <Chip key={name} name={name} />)}
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 400 240"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      className="w-full max-w-md text-accent"
    >
      {shapes[drawing].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

function Chip({ name, filled = false }: { name: string; filled?: boolean }) {
  return (
    <span
      className={
        filled
          ? "flex h-14 items-center justify-center gap-3 rounded-control bg-accent text-on-accent"
          : "flex h-14 items-center justify-center gap-3 rounded-control border border-line bg-panel"
      }
    >
      <TechIcon name={name} className="size-6" />
      <span className="font-display text-lg font-semibold tracking-tight">{name}</span>
    </span>
  );
}
