import type { Lang } from "@/i18n/lang";
import { cn } from "@/utils/cn";

/** Round flag. Drawn, because Windows shows no flag emoji. */
export function Flag({ lang, className }: { lang: Lang; className?: string }) {
  return (
    <svg viewBox="0 0 30 30" aria-hidden="true" className={cn("rounded-full", className)}>
      {lang === "lo" ? (
        <>
          <path fill="#ce1126" d="M0 0h30v30H0z" />
          <path fill="#002868" d="M0 7.5h30v15H0z" />
          <circle cx="15" cy="15" r="6" fill="#fff" />
        </>
      ) : (
        <>
          <path fill="#012169" d="M0 0h30v30H0z" />
          <path stroke="#fff" strokeWidth="6" d="m0 0 30 30M30 0 0 30" />
          {/* The red diagonals sit off the middle of the white ones, turned around the centre. */}
          {[0, 90, 180, 270].map((turn) => (
            <path key={turn} stroke="#c8102e" strokeWidth="2" d="M-.7.7l15 15" transform={`rotate(${turn} 15 15)`} />
          ))}
          <path stroke="#fff" strokeWidth="10" d="M15 0v30M0 15h30" />
          <path stroke="#c8102e" strokeWidth="6" d="M15 0v30M0 15h30" />
        </>
      )}
    </svg>
  );
}
