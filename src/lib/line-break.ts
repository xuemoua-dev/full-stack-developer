/**
 * Splits a text into the parts a line may end after. Lao has no spaces between
 * words, so the words come from the dictionary in the JavaScript engine.
 */
export function lineParts(text: string): string[] {
  const parts: string[] = [];
  for (const { segment, isWordLike } of new Intl.Segmenter("lo", { granularity: "word" }).segment(text)) {
    // Spaces and punctuation stay with the word before them.
    if (!isWordLike && parts.length > 0) parts[parts.length - 1] += segment;
    else parts.push(segment);
  }
  return parts;
}
