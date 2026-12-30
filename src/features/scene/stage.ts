import {
  ACESFilmicToneMapping, type BufferGeometry, DirectionalLight, Group, Mesh,
  PerspectiveCamera, Scene, type Texture, TextureLoader, WebGLRenderer,
} from "three";
import { createMaterials, createRoom, looks, paint } from "@/features/scene/materials";
import { createModel, type Model } from "@/features/scene/models";
import { createPortrait } from "@/features/scene/portrait";
import { logoGeometry, wordGeometry } from "@/features/scene/shapes";
import type { Theme } from "@/lib/theme";
import type { Project } from "@/types/portfolio";

/**
 * One WebGL canvas behind the whole home page. One unit is one CSS pixel at
 * z = 0, with the origin in the middle of the screen and y pointing up. The 3D
 * objects follow plain HTML elements, so the layout stays in the page:
 *
 *   data-stage            a section that needs the canvas to run
 *   data-anchor="..."     where the word and the portrait go
 *   data-clear            text that the circling logos keep away from
 *   data-logo="React"     where the logo lands in the skills section
 *   data-model="stack"    where a project model stands
 */
export type StageOptions = {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  photo: { src: string; width: number; height: number };
  word: string;
  onReady: () => void;
  onLost: () => void;
};

type Box = { x: number; y: number; width: number; height: number; top: number; shown: boolean };

const FIELD_OF_VIEW = 30;
const WORD_DEPTH = -230;

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const settle = (value: number) => 1 - Math.pow(1 - clamp(value), 4);
const glide = (value: number) => {
  const t = clamp(value);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
/** The same scattered number for the same index on every visit, from -1 to 1. */
const scatter = (index: number, salt: number) => {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return (value - Math.floor(value)) * 2 - 1;
};

export async function createStage({
  root, canvas, photo, word, onReady, onLost,
}: StageOptions): Promise<() => void> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearAlpha(0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 20, 8000);
  const materials = createMaterials();
  const leftLamp = new DirectionalLight();
  const rightLamp = new DirectionalLight();
  const topLamp = new DirectionalLight();
  scene.add(leftLamp, rightLamp, topLamp);

  // The page

  const find = (selector: string) => root.querySelector<HTMLElement>(selector);
  const anchors = {
    hero: find('[data-anchor="hero"]'),
    word: find('[data-anchor="word"]'),
    portrait: find('[data-anchor="hero-portrait"]'),
    about: find('[data-anchor="about-portrait"]'),
  };

  const texts = [...root.querySelectorAll<HTMLElement>("[data-clear]")];

  let viewWidth = 1;
  let viewHeight = 1;
  let distance = 1;

  function measure(element: HTMLElement | null): Box {
    if (!element) return { x: 0, y: 0, width: 0, height: 0, top: 0, shown: false };
    const { left, top, width, height } = element.getBoundingClientRect();
    return {
      x: left + width / 2 - viewWidth / 2,
      y: viewHeight / 2 - (top + height / 2),
      width,
      height,
      top,
      shown: width > 0 && top < viewHeight * 1.25 && top + height > viewHeight * -0.25,
    };
  }

  // The objects

  const texture = await new TextureLoader().loadAsync(photo.src);
  const portrait = createPortrait(texture, photo.width, photo.height);
  portrait.mesh.renderOrder = 1;
  scene.add(portrait.mesh);

  // The theme

  const rooms = new Map<Theme, Texture>();
  function applyTheme() {
    const theme: Theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    const look = looks[theme];
    const room = rooms.get(theme) ?? createRoom(renderer, look);
    rooms.set(theme, room);
    paint(materials, look, room);
    portrait.paint(look.portrait);
    [leftLamp, rightLamp, topLamp].forEach((lamp, index) => {
      const { color, power } = look.lamps[index]!;
      lamp.color.set(color);
      lamp.intensity = power;
    });
  }
  applyTheme();
  const themeWatcher = new MutationObserver(() => {
    applyTheme();
    // The fade to the new theme starts from this picture.
    if (frame) renderer.render(scene, camera);
  });

  const { letters, width: wordWidth } = wordGeometry(word);
  const wordGroup = new Group();
  const letterMeshes = letters.map(({ geometry, x }) => {
    const mesh = new Mesh(geometry, materials.word);
    wordGroup.add(mesh);
    return { mesh, x, lift: 0 };
  });
  scene.add(wordGroup);

  const geometries = new Map<string, BufferGeometry>();
  const logos = [...root.querySelectorAll<HTMLElement>("[data-logo]")].flatMap((slot) => {
    const name = slot.dataset.logo ?? "";
    const geometry = logoGeometry(name);
    // No outline for this one. Its flat icon stays.
    slot.toggleAttribute("data-flat", !geometry);
    if (!geometry) return [];
    geometries.set(name, geometry);
    const mesh = new Mesh(geometry, materials.logo);
    scene.add(mesh);
    return [{ slot, mesh, docked: 0, spin: 0, spinTarget: 0 }];
  });

  const models = [...root.querySelectorAll<HTMLElement>("[data-model]")].map((slot) => {
    const model: Model = createModel(
      slot.dataset.model as Project["drawing"],
      slot.dataset.technologies?.split("|").filter(Boolean) ?? [],
      materials,
      geometries,
    );
    scene.add(model.group);
    return { slot, model, seen: 0 };
  });

  // Input

  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    pointer.targetX = clamp((event.clientX / viewWidth) * 2 - 1, -1, 1);
    pointer.targetY = clamp(1 - (event.clientY / viewHeight) * 2, -1, 1);
  }
  /** A skill turns its logo once when the pointer enters it. */
  function onPointerOver(event: PointerEvent) {
    if (!(event.target instanceof Element)) return;
    const skill = event.target.closest("[data-skill]");
    if (!skill || (event.relatedTarget instanceof Node && skill.contains(event.relatedTarget))) return;
    const logo = logos.find(({ slot }) => skill.contains(slot));
    if (logo) logo.spinTarget += Math.PI * 2;
  }

  // Size

  let density = Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.75 : 2);
  function resize() {
    viewWidth = canvas.clientWidth || 1;
    viewHeight = canvas.clientHeight || 1;
    distance = viewHeight / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
    renderer.setPixelRatio(density);
    renderer.setSize(viewWidth, viewHeight, false);
    camera.aspect = viewWidth / viewHeight;
    camera.position.set(0, 0, distance);
    camera.updateProjectionMatrix();
  }

  // Every frame

  let clock = 0;
  let travelled = 0;

  function update(delta: number) {
    clock += delta;
    const follow = (speed: number) => 1 - Math.exp(-delta * speed);
    pointer.x += (pointer.targetX - pointer.x) * follow(5);
    pointer.y += (pointer.targetY - pointer.y) * follow(5);

    leftLamp.position.set(-1.2 + pointer.x * 0.5, 0.5 + pointer.y * 0.4, 0.5);
    rightLamp.position.set(1.2 + pointer.x * 0.5, -0.2 + pointer.y * 0.4, 0.35);
    topLamp.position.set(pointer.x * 0.8, 0.9 + pointer.y * 0.5, 1);

    // Read the whole layout first, then move things.
    const hero = measure(anchors.hero);
    const wordBox = measure(anchors.word);
    const home = measure(anchors.portrait);
    const about = measure(anchors.about);
    const slots = logos.map(({ slot }) => measure(slot));
    const stands = models.map(({ slot }) => measure(slot));
    const clear = texts.map(measure).filter(({ shown }) => shown);

    // The hero lets go of its objects while the next section arrives.
    const leaving = clamp(-hero.top / (hero.height || 1));
    const hasAbout = about.width > 0;
    const target = hasAbout ? clamp((viewHeight * 0.92 - about.top) / (viewHeight * 0.72)) : leaving;
    travelled += (target - travelled) * follow(9);
    const journey = glide(travelled);

    // The portrait
    const place = hasAbout ? journey : 0;
    const height = mix(home.height, about.height, place);
    const turn = Math.sin(place * Math.PI);
    portrait.mesh.visible = home.shown || about.shown;
    portrait.mesh.position.set(mix(home.x, about.x, place), mix(home.y, about.y, place), turn * 90);
    portrait.mesh.rotation.set(-pointer.y * 0.05, pointer.x * 0.17 + turn * 0.55 + place * 0.1, 0);
    // The plane is one unit high, so the same scale works on all three axes.
    portrait.mesh.scale.setScalar(height || 1);
    portrait.light(settle((clock - 0.1) / 1.6), pointer.x, pointer.y);

    // The word
    wordGroup.visible = wordBox.shown;
    if (wordGroup.visible) {
      const away = (distance - WORD_DEPTH) / distance;
      const scale = (wordBox.width / wordWidth) * away;
      wordGroup.position.set(wordBox.x * away, wordBox.y * away, WORD_DEPTH);
      wordGroup.scale.setScalar(scale);
      wordGroup.rotation.set(-pointer.y * 0.06, pointer.x * 0.09, 0);
      const pointerX = (pointer.x * viewWidth * 0.5 - wordBox.x) / (wordBox.width / wordWidth);
      const burst = leaving * leaving * 1.5 + leaving * 0.25;

      letterMeshes.forEach((letter, index) => {
        const { mesh, x } = letter;
        const enter = settle((clock - 0.15 - index * 0.075) / 1.3);
        const near = Math.exp(-(((pointerX - x) / 62) ** 2)) * clamp(1 - leaving * 3);
        letter.lift += (near - letter.lift) * follow(6);
        mesh.visible = enter > 0;
        mesh.position.set(
          x + (x * 0.7 + scatter(index, 1) * 40) * burst,
          (1 - enter) * -46 + scatter(index, 2) * 70 * burst + 26 * burst,
          Math.sin(clock * 0.8 + index * 0.7) * 3 + letter.lift * 34 + (1 - enter) * -60 + (90 + scatter(index, 3) * 60) * burst,
        );
        mesh.rotation.set(
          (1 - enter) * -1.7 + scatter(index, 4) * 1.6 * burst,
          letter.lift * 0.22 + scatter(index, 5) * 1.9 * burst,
          scatter(index, 6) * 0.9 * burst,
        );
      });
    }

    // The logos: around the portrait, along with it, then into their places.
    const ringWidth = Math.min(home.height * 0.5, viewWidth * 0.41);
    const aboutRing = hasAbout
      ? Math.min(about.height * 0.4, (about.x + viewWidth / 2 - 40) * 0.82)
      : viewWidth * 0.95;
    logos.forEach((logo, index) => {
      const slot = slots[index]!;
      // A flight that has started always finishes, so no logo hangs over the text
      // when the page stops. It starts while its slot is still below the screen.
      const step = delta / (0.95 + (index % 4) * 0.14);
      const goal = slot.top < viewHeight * (1.32 - (index % 4) * 0.05) ? 1 : 0;
      logo.docked += clamp(goal - logo.docked, -step, step);
      logo.spin += (logo.spinTarget - logo.spin) * follow(4.5);
      const dock = glide(logo.docked);

      const enter = settle((clock - 0.7 - index * 0.07) / 1.7);
      const angle = (index / logos.length) * Math.PI * 2 + clock * 0.15 + (1 - enter) * -1.6 + journey * 1.4;
      const radius = mix(ringWidth, aboutRing, journey) * enter;
      const sway = Math.sin(clock * 0.9 + index * 1.7);
      const ringX = mix(home.x, hasAbout ? about.x : 0, journey) + Math.cos(angle) * radius;
      const ringY = mix(home.y + home.height * (hasAbout ? 0.05 : -0.08), hasAbout ? about.y - about.height * 0.14 : home.y - home.height * 0.4, journey)
        - Math.sin(angle) * radius * 0.26 + Math.cos(angle) * radius * 0.2 + sway * 7;
      // The far side of the ring is flatter, so the logos stay in front of the word.
      const ringZ = Math.sin(angle) * (Math.sin(angle) < 0 ? Math.min(radius * 0.95, 130) : radius * 0.95) + 20;

      const flight = Math.sin(dock * Math.PI);
      const x = mix(ringX, slot.x, dock) + flight * scatter(index, 7) * 90;
      const y = mix(ringY, slot.y, dock);
      const z = mix(ringZ, 0, dock) + flight * 300;

      // Near a text block the logo shrinks away, so the words stay readable.
      const lens = distance / (distance - z);
      const room = clear.reduce((least, box) => {
        const sideways = Math.max(Math.abs(x * lens - box.x) - box.width / 2, 0);
        const upright = Math.max(Math.abs(y * lens - box.y) - box.height / 2, 0);
        return Math.min(least, Math.hypot(sideways, upright));
      }, Infinity);
      const open = glide((room - 22) / 46);
      const size = mix(clamp(home.height * 0.1, 30, 62) * enter * open, slot.width * 0.82, dock);

      logo.mesh.visible = size > 1 && Math.abs(y) < viewHeight && (slot.shown || home.shown || about.shown);
      logo.mesh.position.set(x, y, z);
      logo.mesh.scale.setScalar(size / 24 || 0.001);
      // In place they all look at the pointer.
      const lookX = clamp((pointer.x * viewWidth * 0.5 - x) / 700, -1, 1) * 0.75 + sway * 0.1;
      const lookY = clamp((y - pointer.y * viewHeight * 0.5) / 700, -1, 1) * 0.6;
      logo.mesh.rotation.set(
        mix(Math.sin(clock * 0.6 + index) * 0.35, lookY, dock),
        mix(Math.sin(clock * 0.5 + index * 2.1) * 0.8, lookX, dock) + dock * Math.PI * 2 + logo.spin,
        mix(Math.sin(clock * 0.4 + index * 1.3) * 0.2, 0, dock),
      );
    });

    // The project models
    models.forEach((item, index) => {
      const stand = stands[index]!;
      const { model } = item;
      const inView = stand.shown && stand.top < viewHeight * 0.92;
      item.seen += ((inView ? 1 : 0) - item.seen) * follow(3.2);
      model.group.visible = stand.shown && item.seen > 0.01;
      if (!model.group.visible) return;
      // A closed column is narrow. The model makes one full turn while it opens.
      const open = clamp((stand.width - 110) / 240);
      const size = Math.min(stand.width / 245, stand.height / 235);
      model.group.position.set(stand.x, stand.y, 0);
      model.group.scale.setScalar(Math.max(size * mix(0.55, 1, item.seen), 0.001));
      model.group.rotation.set(
        model.pose.x - pointer.y * 0.16 * open,
        model.pose.y + Math.sin(clock * 0.45 + index) * 0.16 + pointer.x * 0.4 * open
          + (1 - item.seen) * -1.6 - (1 - glide(open)) * Math.PI * 2,
        0,
      );
      model.update(clock + index * 2);
    });
  }

  // The loop runs only while a section that uses it is on screen.

  let frame = 0;
  let last = 0;
  let slow = 0;
  let ready = false;
  const visible = new Set<Element>();

  function render(now: number) {
    frame = requestAnimationFrame(render);
    const elapsed = (now - last) / 1000;
    last = now;
    // Two seconds of slow frames mean the screen has more pixels than the GPU can fill.
    slow = elapsed > 0.024 && elapsed < 0.2 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 70 && density > 1) {
      density = Math.max(1, density * 0.75);
      slow = 0;
      resize();
    }
    // The canvas scrolls with the page and is moved back into view here. The
    // objects therefore never slide against the text while the page scrolls.
    const { top } = root.getBoundingClientRect();
    canvas.style.transform = `translate3d(0, ${-top}px, 0)`;
    update(clamp(elapsed, 0, 0.05));
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
  }
  function start() {
    if (frame || visible.size === 0 || document.hidden) return;
    canvas.style.visibility = "";
    last = performance.now();
    frame = requestAnimationFrame(render);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  const watcher = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    }
    if (visible.size > 0) start();
    else {
      stop();
      canvas.style.visibility = "hidden";
    }
  }, { rootMargin: "20% 0px" });

  const onVisibility = () => (document.hidden ? stop() : start());
  const onContextLost = (event: Event) => {
    event.preventDefault();
    stop();
    onLost();
  };
  const sizes = new ResizeObserver(resize);

  resize();
  await renderer.compileAsync(scene, camera);

  sizes.observe(canvas);
  themeWatcher.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  for (const section of root.querySelectorAll("[data-stage]")) watcher.observe(section);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  root.addEventListener("pointerover", onPointerOver, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);

  return () => {
    stop();
    watcher.disconnect();
    sizes.disconnect();
    themeWatcher.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    root.removeEventListener("pointerover", onPointerOver);
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    scene.traverse((item) => {
      if (item instanceof Mesh) (item.geometry as BufferGeometry).dispose();
    });
    for (const material of Object.values(materials)) material.dispose();
    portrait.mesh.material.dispose();
    texture.dispose();
    for (const room of rooms.values()) room.dispose();
    renderer.dispose();
  };
}
