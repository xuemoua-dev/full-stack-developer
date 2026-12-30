import { type BufferGeometry, ExtrudeGeometry } from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { brandPaths, officeMark } from "@/components/ui/brand-paths";
import { letterMarks } from "@/features/scene/letter-outlines";
import { layoutWord, wordMiddle } from "@/features/scene/word-layout";

type Extrusion = { depth: number; bevel: number; curves: number };

const loader = new SVGLoader();

/**
 * Turns the outline of an SVG path into a solid with rounded edges. It turns
 * around `middle`, or around the middle of its own box.
 */
function extrude(path: string, { depth, bevel, curves }: Extrusion, middle?: { x: number; y: number }): BufferGeometry {
  const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${path}"/></svg>`);
  const flat = new ExtrudeGeometry(paths.flatMap((item) => item.toShapes()), {
    depth,
    curveSegments: curves,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.7,
    bevelOffset: bevel * -0.7,
    bevelSegments: 3,
  });
  if (middle) flat.translate(-middle.x, -middle.y, -depth / 2);
  else flat.center();
  // SVG draws downwards. Half a turn around X puts the shape upright without mirroring it.
  flat.rotateX(Math.PI);
  const smooth = toCreasedNormals(flat, 0.6);
  if (smooth !== flat) flat.dispose();
  return smooth;
}

/** A technology logo in a box of about 24 units. */
export function logoGeometry(name: string): BufferGeometry | null {
  const path = brandPaths[name] ?? letterMarks[name] ?? (name === "Microsoft Office" ? officeMark : undefined);
  return path ? extrude(path, { depth: 3.4, bevel: 0.42, curves: 8 }) : null;
}

export type Letter = { geometry: BufferGeometry; x: number };

/** Solid letters on a 100 unit em, laid out from the middle of the word. */
export function wordGeometry(word: string): { letters: Letter[]; width: number } {
  const cache = new Map<string, BufferGeometry>();
  const { letters: placed, width } = layoutWord(word);

  const letters = placed.map(({ letter, path, advance, x }) => {
    let geometry = cache.get(letter);
    if (!geometry) {
      // One line through all letters, so that marks and tails keep their height.
      geometry = extrude(path, { depth: 20, bevel: 1.7, curves: 14 }, { x: advance / 2, y: wordMiddle });
      cache.set(letter, geometry);
    }
    return { geometry, x: x + advance / 2 - width / 2 };
  });
  return { letters, width };
}
