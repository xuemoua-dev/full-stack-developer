import {
  BackSide, BoxGeometry, Color, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PMREMGenerator, Scene, type Texture, type WebGLRenderer,
} from "three";
import type { Theme } from "@/lib/theme";

const mint = "#54e3b4";
const amber = "#ffb651";

type Panel = { color: string; power: number; size: [number, number, number]; at: [number, number, number] };
/** `shine` is the strength of the reflections. */
type Finish = { color: string; roughness: number; metalness: number; shine: number; glow?: number };

/** How the scene is lit and painted in one theme. */
type Look = {
  /** Light panels that the metal reflects, and the colour of the walls behind them. */
  walls: string;
  room: Panel[];
  /** Direct light from the left, from the right and from above. */
  lamps: { color: string; power: number }[];
  finishes: Record<"logo" | "word" | "body" | "screen" | "ink" | "mint" | "amber", Finish>;
  portrait: {
    left: string;
    right: string;
    /** Strength of the light along the outline of the photo. */
    rim: number;
    /** Brightness at the end of the photo. It fades into the page. */
    end: number;
  };
};

const lit = (color: string, glow: number): Finish => ({ color, glow, metalness: 0.2, roughness: 0.45, shine: 0.5 });

export const looks: Record<Theme, Look> = {
  /** A dark room with a mint light on the left, an amber one on the right and a soft white one above. */
  dark: {
    walls: "#060a09",
    room: [
      { color: mint, power: 9, size: [0.2, 9, 5], at: [-9, 1, 2] },
      { color: amber, power: 8, size: [0.2, 6, 3], at: [9, -1, 1] },
      { color: "#ffffff", power: 7, size: [8, 0.2, 3], at: [0, 9, 3] },
      { color: "#ffffff", power: 2.2, size: [5, 2.5, 0.2], at: [-2, 3, 9.5] },
      { color: mint, power: 2.5, size: [7, 1, 0.2], at: [2, -5, 9.5] },
    ],
    lamps: [{ color: mint, power: 2.4 }, { color: amber, power: 1.7 }, { color: "#ffffff", power: 1.3 }],
    finishes: {
      logo: { color: "#e6f4ed", metalness: 0.92, roughness: 0.2, shine: 1.15 },
      word: { color: "#48635b", metalness: 0.92, roughness: 0.36, shine: 0.72 },
      body: { color: "#2d463f", metalness: 0.5, roughness: 0.4, shine: 1.1 },
      screen: { color: "#0c1412", metalness: 0.3, roughness: 0.42, shine: 0.7 },
      ink: lit("#e6f4ed", 0.22),
      mint: lit(mint, 0.5),
      amber: lit(amber, 0.5),
    },
    portrait: { left: mint, right: amber, rim: 1, end: 0.3 },
  },
  /** A white studio. The same two colours, and dark boards that draw the edges of the metal. */
  light: {
    walls: "#c3d3cb",
    room: [
      { color: mint, power: 3.4, size: [0.2, 9, 5], at: [-9, 1, 2] },
      { color: amber, power: 4, size: [0.2, 6, 3], at: [9, -1, 1] },
      { color: "#ffffff", power: 5, size: [8, 0.2, 3], at: [0, 9, 3] },
      { color: "#ffffff", power: 2.4, size: [5, 2.5, 0.2], at: [-2, 3, 9.5] },
      { color: "#10231c", power: 1, size: [9, 2, 0.2], at: [1, -3.5, 9.4] },
      { color: "#10231c", power: 1, size: [0.2, 3, 9], at: [-8.8, -5, 0] },
    ],
    lamps: [{ color: "#c9f5e4", power: 1.5 }, { color: "#ffd9a6", power: 1.2 }, { color: "#ffffff", power: 1.6 }],
    finishes: {
      logo: { color: "#23755c", metalness: 0.86, roughness: 0.24, shine: 1.05 },
      word: { color: "#93c9b4", metalness: 0.75, roughness: 0.32, shine: 0.85 },
      body: { color: "#bcd3c8", metalness: 0.25, roughness: 0.42, shine: 0.7 },
      screen: { color: "#f1f7f3", metalness: 0.05, roughness: 0.5, shine: 0.5 },
      ink: lit("#2c4a40", 0),
      mint: lit("#2db78c", 0.12),
      amber: lit("#ee9a2f", 0.16),
    },
    portrait: { left: "#a8f0d6", right: "#ffd596", rim: 0.4, end: 1 },
  },
};

/** What the metal reflects. Its colour comes mostly from here. */
export function createRoom(renderer: WebGLRenderer, { walls, room: panels }: Look): Texture {
  const room = new Scene();
  const box = new BoxGeometry();
  const shell = new Mesh(box, new MeshBasicMaterial({ color: walls, side: BackSide }));
  shell.scale.setScalar(20);
  room.add(shell);
  for (const { color, power, size, at } of panels) {
    const mesh = new Mesh(box, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    mesh.scale.set(...size);
    mesh.position.set(...at);
    room.add(mesh);
  }

  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(room, 0.035);
  generator.dispose();
  room.traverse((item) => {
    if (item instanceof Mesh) (item.material as MeshBasicMaterial).dispose();
  });
  box.dispose();
  return texture;
}

export function createMaterials() {
  return {
    logo: new MeshStandardMaterial(),
    word: new MeshStandardMaterial(),
    body: new MeshStandardMaterial(),
    screen: new MeshStandardMaterial(),
    /** Lines of text on the models. */
    ink: new MeshStandardMaterial(),
    mint: new MeshStandardMaterial(),
    amber: new MeshStandardMaterial(),
  };
}

export type Materials = ReturnType<typeof createMaterials>;

/** Repaints the materials in place, so a theme change does not restart the scene. */
export function paint(materials: Materials, { finishes }: Look, envMap: Texture) {
  for (const name of Object.keys(materials) as (keyof Materials)[]) {
    const { color, roughness, metalness, shine, glow = 0 } = finishes[name];
    const material = materials[name];
    material.color.set(color);
    material.emissive.set(color);
    material.emissiveIntensity = glow;
    material.roughness = roughness;
    material.metalness = metalness;
    material.envMap = envMap;
    material.envMapIntensity = shine;
  }
}
