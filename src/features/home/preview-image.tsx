/* eslint-disable @next/next/no-img-element -- drawn by ImageResponse, which needs plain img elements */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { create, type Font } from "fontkit";
import { ImageResponse } from "next/og";
import type { Lang } from "@/i18n/lang";
import { getPortfolio } from "@/lib/content/store";
import { lineParts } from "@/lib/line-break";
import { getSite } from "@/lib/site";

const size = { width: 1200, height: 630 };
const TEXT_WIDTH = 602;
/** Space above and below the text. A Lao tone mark over a vowel stands higher than its line. */
const MARGIN = 32;

const fonts: Record<Lang, { bold: string; regular: string; lineHeight: number }> = {
  lo: { bold: "NotoSansLao-CV-Bold.ttf", regular: "NotoSansLao-CV-Regular.ttf", lineHeight: 1.45 },
  en: { bold: "Poppins-Bold.ttf", regular: "Poppins-Regular.ttf", lineHeight: 1.25 },
};

export function previewImageMetadata(lang: Lang) {
  const alt = `${getSite(lang).fullName}, ${getPortfolio(lang).hero.headline}`;
  return [{ id: "card", alt, size, contentType: "image/png" }];
}

function wrap(font: Font, text: string, scale: number): string[] {
  const lines = [""];
  for (const part of lineParts(text)) {
    const line = `${lines.at(-1)}${part}`;
    if (lines.at(-1) && font.layout(line.trimEnd()).advanceWidth * scale > TEXT_WIDTH) lines.push(part);
    else lines[lines.length - 1] = line;
  }
  return lines;
}

/** Text as outlines. ImageResponse does not place Lao vowels and tone marks. */
function drawText(font: Font, text: string, { fontSize, lineHeight, top }: { fontSize: number; lineHeight: number; top: number }) {
  const scale = fontSize / font.unitsPerEm;
  const step = fontSize * lineHeight;
  const lines = wrap(font, text, scale);
  const paths = lines.map((line, index) => {
    const { glyphs, positions } = font.layout(line.trimEnd());
    let pen = 0;
    const shapes = glyphs.map((glyph, position) => {
      const { xAdvance, xOffset, yOffset } = positions[position]!;
      const shape = `<path transform="translate(${pen + xOffset} ${yOffset})" d="${glyph.path.toSVG()}"/>`;
      pen += xAdvance;
      return shape;
    });
    const baseline = top + step * index + (step + fontSize * 0.7) / 2;
    return `<g transform="translate(0 ${baseline}) scale(${scale} ${-scale})">${shapes.join("")}</g>`;
  });
  return { paths: paths.join(""), height: step * lines.length };
}

export async function previewImage(lang: Lang) {
  const { person, hero } = getPortfolio(lang);
  const { bold, regular, lineHeight } = fonts[lang];
  const publicDir = path.join(process.cwd(), "public");
  const [photo, boldFile, regularFile] = await Promise.all([
    readFile(path.join(publicDir, person.photo.src), "base64"),
    readFile(path.join(publicDir, "fonts", bold)),
    readFile(path.join(publicDir, "fonts", regular)),
  ]);

  const name = drawText(create(boldFile) as Font, getSite(lang).fullName, { fontSize: 84, lineHeight: lineHeight - 0.15, top: 0 });
  const headline = drawText(create(regularFile) as Font, hero.headline, { fontSize: 34, lineHeight, top: name.height + 24 });
  const height = name.height + 24 + headline.height + MARGIN * 2;
  const text =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${TEXT_WIDTH}" height="${height}" viewBox="0 ${-MARGIN} ${TEXT_WIDTH} ${height}">` +
    `<g fill="#54e3b4">${name.paths}</g><g fill="#e6f4ed">${headline.paths}</g></svg>`;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0a100e" }}>
        <img src={`data:image/jpeg;base64,${photo}`} width={470} height={630} alt="" />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, padding: 64 }}>
          <img src={`data:image/svg+xml;base64,${Buffer.from(text).toString("base64")}`} width={TEXT_WIDTH} height={height} alt="" />
        </div>
      </div>
    ),
    size,
  );
}
