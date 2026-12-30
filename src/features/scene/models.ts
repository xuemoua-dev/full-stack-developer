import {
  type BufferGeometry, CatmullRomCurve3, CylinderGeometry, Group, type Material, Mesh,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Materials } from "@/features/scene/materials";
import type { Project } from "@/types/portfolio";

/**
 * One model for each kind of project, in a box of about 200 units. Like the
 * line drawings they replace, they show no real interface.
 */
export type Model = {
  group: Group;
  /** Resting turn, so each model shows its best side. */
  pose: { x: number; y: number };
  update: (time: number) => void;
};

type Size = [number, number, number];
type Block = { size: Size; at: Size; material: Material; radius?: number };

function block({ size, at, material, radius = 3 }: Block): Mesh {
  const mesh = new Mesh(new RoundedBoxGeometry(...size, 3, Math.min(radius, Math.min(...size) / 2)), material);
  mesh.position.set(...at);
  return mesh;
}

/** Layers that breathe in and out of the surface behind them, one after the other. */
function floatLayers(layers: Mesh[], reach: number) {
  const home = layers.map((layer) => layer.position.z);
  return (time: number) => {
    layers.forEach((layer, index) => {
      layer.position.z = home[index]! + (0.5 + 0.5 * Math.sin(time * 1.1 - index * 0.55)) * reach;
    });
  };
}

function stack(materials: Materials, logos: Map<string, BufferGeometry>, technologies: readonly string[]): Model {
  const group = new Group();
  const names = technologies.filter((name) => logos.has(name));
  // The first two work together in the browser. Each of the rest gets its own floor.
  const floors = [names.slice(0, 2), ...names.slice(2).toReversed().map((name) => [name])];
  const gap = 68;
  const edges = [materials.mint, materials.ink, materials.amber];

  const slabs = floors.map((floor, index) => {
    const slab = new Group();
    slab.add(block({ size: [168, 9, 92], at: [0, 0, 0], material: materials.body, radius: 4 }));
    slab.add(block({ size: [120, 2.4, 2.4], at: [0, 0, 46.4], material: edges[index % edges.length]!, radius: 1.2 }));
    floor.forEach((name, position) => {
      const logo = new Mesh(logos.get(name), materials.logo);
      logo.scale.setScalar(1.66);
      logo.position.set((position - (floor.length - 1) / 2) * 66, 26, 8);
      slab.add(logo);
    });
    group.add(slab);
    return slab;
  });

  return {
    group,
    pose: { x: 0.34, y: -0.5 },
    update(time) {
      slabs.forEach((slab, index) => {
        slab.position.y = ((floors.length - 1) / 2 - index) * gap - 12 + Math.sin(time * 0.9 + index * 0.9) * 3.5;
      });
    },
  };
}

function device(materials: Materials): Model {
  const { body, screen, mint, amber, ink } = materials;
  const group = new Group();
  group.add(block({ size: [100, 196, 13], at: [0, 0, 0], material: body, radius: 6.4 }));
  group.add(block({ size: [90, 186, 3], at: [0, 0, 6.2], material: screen, radius: 1.4 }));
  const layers = [
    block({ size: [44, 7, 4], at: [-14, 76, 11], material: ink, radius: 2 }),
    block({ size: [12, 12, 4], at: [31, 76, 11], material: mint, radius: 2 }),
    block({ size: [76, 54, 5], at: [0, 36, 11], material: mint }),
    block({ size: [35, 30, 5], at: [-20.5, -14, 11], material: body }),
    block({ size: [35, 30, 5], at: [20.5, -14, 11], material: body }),
    block({ size: [60, 5, 4], at: [-8, -42, 11], material: ink, radius: 2 }),
    block({ size: [42, 5, 4], at: [-17, -53, 11], material: ink, radius: 2 }),
    block({ size: [76, 17, 5], at: [0, -76, 11], material: amber }),
  ];
  group.add(...layers);
  return { group, pose: { x: 0.12, y: -0.52 }, update: floatLayers(layers, 13) };
}

function page(materials: Materials): Model {
  const { body, screen, mint, amber, ink } = materials;
  const group = new Group();
  group.add(block({ size: [214, 148, 10], at: [0, 0, 0], material: body, radius: 5 }));
  group.add(block({ size: [204, 138, 3], at: [0, 0, 5], material: screen, radius: 1.4 }));
  const layers = [
    block({ size: [38, 7, 4], at: [-76, 57, 10], material: mint, radius: 2 }),
    block({ size: [54, 5, 4], at: [66, 57, 10], material: ink, radius: 2 }),
    block({ size: [88, 9, 4], at: [-51, 32, 10], material: ink, radius: 2 }),
    block({ size: [64, 9, 4], at: [-63, 17, 10], material: ink, radius: 2 }),
    block({ size: [38, 14, 5], at: [-76, -4, 10], material: amber }),
    block({ size: [74, 54, 6], at: [56, 13, 10], material: mint }),
    block({ size: [59, 32, 5], at: [-65.5, -44, 10], material: body }),
    block({ size: [59, 32, 5], at: [0, -44, 10], material: body }),
    block({ size: [59, 32, 5], at: [65.5, -44, 10], material: body }),
  ];
  group.add(...layers);
  return { group, pose: { x: 0.14, y: 0.5 }, update: floatLayers(layers, 13) };
}

function network(materials: Materials): Model {
  const group = new Group();
  const hub = new Group();
  hub.add(new Mesh(new CylinderGeometry(31, 35, 20, 48), materials.body));
  const ring = new Mesh(new TorusGeometry(27, 2, 12, 64), materials.mint);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 10.6;
  hub.add(ring);
  group.add(hub);

  const bead = new SphereGeometry(3.6, 16, 12);
  const routes = Array.from({ length: 6 }, (_, index) => {
    const angle = (index / 6) * Math.PI * 2 + 0.3;
    const reach = index % 2 ? 80 : 94;
    const end = new Vector3(Math.cos(angle) * reach, 0, Math.sin(angle) * reach);
    const curve = new CatmullRomCurve3([
      new Vector3(Math.cos(angle) * 30, 0, Math.sin(angle) * 30),
      new Vector3(end.x * 0.6, -13, end.z * 0.6),
      end,
    ]);
    group.add(new Mesh(new TubeGeometry(curve, 24, 1.5, 8), materials.body));

    const node = new Group();
    node.position.copy(end);
    node.rotation.y = -angle;
    node.add(block({ size: [24, 34, 26], at: [0, 10, 0], material: materials.body }));
    const lamp = index % 3 === 0 ? materials.amber : materials.ink;
    node.add(block({ size: [2, 3, 16], at: [-12.4, 18, 0], material: lamp, radius: 1 }));
    node.add(block({ size: [2, 3, 16], at: [-12.4, 10, 0], material: lamp, radius: 1 }));
    group.add(node);

    const pulse = new Mesh(bead, index % 3 === 0 ? materials.amber : materials.mint);
    group.add(pulse);
    return { curve, pulse, offset: index * 0.37 };
  });

  return {
    group,
    pose: { x: 0.62, y: 0.2 },
    update(time) {
      for (const { curve, pulse, offset } of routes) {
        // Out to the machine and back again.
        const phase = (time * 0.32 + offset) % 2;
        curve.getPointAt(phase < 1 ? phase : 2 - phase, pulse.position);
      }
      ring.scale.setScalar(1 + Math.sin(time * 2.2) * 0.025);
    },
  };
}

export function createModel(
  kind: Project["drawing"],
  technologies: readonly string[],
  materials: Materials,
  logos: Map<string, BufferGeometry>,
): Model {
  if (kind === "stack") return stack(materials, logos, technologies);
  if (kind === "device") return device(materials);
  if (kind === "page") return page(materials);
  return network(materials);
}
