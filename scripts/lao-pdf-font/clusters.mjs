/*
 * Step 1 of 2. Shapes every Lao consonant with every set of marks and prints
 * the glyphs and their positions as JSON. See build.py.
 */
import { openSync } from "fontkit";

const consonants = [..."ກຂຄງຈສຊຍດຕຖທນບປຜຝພຟມຢຣລວຫອຮໜໝ"];
const vowels = ["", ..."ິີຶືັົໍຸູ"];
const tones = ["", ..."່້໊໋໌"];
const NIGGAHITA = "ໍ";
const AA = "າ";
const AM = "ຳ";

/** Spellings of one cluster. react-pdf splits the vowel ຳ, and people type its parts in any order. */
function* clusters() {
  for (const consonant of consonants) {
    // Only ຫ takes the small ລ below it.
    for (const base of consonant === "ຫ" ? [consonant, `${consonant}ຼ`] : [consonant]) {
      for (const tone of tones) {
        for (const vowel of vowels) {
          const text = base + vowel + tone;
          if (text.length > 1) yield { text, spellings: [text] };
        }
        yield {
          text: base + tone + AM,
          spellings: [base + tone + AM, base + tone + NIGGAHITA + AA, base + NIGGAHITA + tone + AA],
        };
      }
    }
  }
}

const font = openSync(process.argv[2]);
const shaped = [...clusters()].map(({ text, spellings }) => {
  const { glyphs, positions } = font.layout(text);
  let pen = 0;
  const parts = glyphs.map(({ name }, index) => {
    const { xAdvance, xOffset, yOffset } = positions[index];
    const part = { name, x: Math.round(pen + xOffset), y: Math.round(yOffset) };
    pen += xAdvance;
    return part;
  });
  return { spellings: spellings.map((word) => [...word].map((letter) => letter.codePointAt(0))), parts, advance: Math.round(pen) };
});
process.stdout.write(JSON.stringify(shaped));
