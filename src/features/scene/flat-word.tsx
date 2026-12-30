import { layoutWord, wordMiddle } from "@/features/scene/word-layout";
import { cn } from "@/utils/cn";

/** Flat copy of the 3D word, from the same outlines, so the two line up. */
export function FlatWord({ word, className }: { word: string; className?: string }) {
  const { letters, width, height } = layoutWord(word);

  return (
    <svg
      viewBox={`0 ${wordMiddle - height / 2} ${width} ${height}`}
      fill="currentColor"
      aria-hidden="true"
      className={cn("w-full", className)}
    >
      {letters.map(({ path, x }) => <path key={x} d={path} transform={`translate(${x} 0)`} />)}
    </svg>
  );
}
