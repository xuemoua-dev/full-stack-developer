import { letterOutlines } from "@/features/scene/letter-outlines";

export type PlacedLetter = { letter: string; path: string; advance: number; x: number };

/** Half the capital height. Both the flat and the 3D word are centred on this line. */
export const wordMiddle = -35;

/** Places the outlines side by side. A Lao vowel or tone mark stays with its consonant. */
export function layoutWord(word: string): { letters: PlacedLetter[]; width: number; height: number } {
  const letters: PlacedLetter[] = [];
  let width = 0;
  for (const letter of word.match(/\P{M}\p{M}*/gu) ?? []) {
    const outline = letterOutlines[letter];
    if (!outline) continue;
    letters.push({ letter, ...outline, x: width });
    width += outline.advance;
  }
  // Lao has marks above the letters and a tail below them.
  return { letters, width, height: /\p{Script=Lao}/u.test(word) ? 107.6 : 72.4 };
}
