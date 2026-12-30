import {
  Color, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, ShaderMaterial,
  type Texture, Vector2,
} from "three";
import type { looks } from "@/features/scene/materials";

const vertexShader = /* glsl */ `
  varying vec2 vUv;

  // A shallow relief: the head and the crossed arms stand out in front of the
  // shoulders, so the photo has real parallax when it turns.
  float dome(vec2 p, vec2 centre, vec2 radius) {
    vec2 d = (p - centre) / radius;
    return sqrt(max(0.0, 1.0 - dot(d, d)));
  }

  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += 0.05 * dome(uv, vec2(0.464, 0.84), vec2(0.21, 0.16));
    p.z += 0.055 * dome(uv, vec2(0.5, 0.37), vec2(0.56, 0.24));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  uniform vec2 texel;
  uniform vec2 rim;
  uniform vec3 leftLight;
  uniform vec3 rightLight;
  uniform vec2 lamp;
  uniform float glow;
  uniform float strength;
  uniform float end;
  varying vec2 vUv;

  float cover(vec2 uv) { return smoothstep(0.3, 0.92, texture2D(map, uv).a); }

  void main() {
    vec4 photo = texture2D(map, vUv);
    // A light unsharp mask, because the photo is scaled to fit.
    vec3 around = (
      texture2D(map, vUv + vec2(texel.x, 0.0)).rgb + texture2D(map, vUv - vec2(texel.x, 0.0)).rgb +
      texture2D(map, vUv + vec2(0.0, texel.y)).rgb + texture2D(map, vUv - vec2(0.0, texel.y)).rgb
    ) * 0.25;
    vec3 colour = photo.rgb + (photo.rgb - around) * 0.3;
    float alpha = cover(vUv);

    // How open the outline is on each side of this point gives the direction
    // the edge faces, and so how much of each lamp it catches.
    float left = 0.0;
    float right = 0.0;
    float top = 0.0;
    for (int i = 1; i <= 6; i++) {
      float reach = float(i);
      left += 1.0 - cover(vUv - vec2(rim.x * reach, 0.0));
      right += 1.0 - cover(vUv + vec2(rim.x * reach, 0.0));
      top += 1.0 - cover(vUv + vec2(0.0, rim.y * reach));
    }
    left = left / 6.0 + top / 18.0;
    right = right / 6.0 + top / 18.0;
    left *= 1.0 - lamp.x * 0.45;
    right *= 1.0 + lamp.x * 0.45;

    colour *= mix(1.0, 0.93, glow);
    colour += leftLight * left * left * 0.72 * glow * strength;
    colour += rightLight * right * right * 0.55 * glow * strength;

    // Below the arms the shirt sinks into the page, because the photo ends there.
    colour *= mix(end, 1.0, smoothstep(0.12, 0.36, vUv.y));
    alpha *= smoothstep(0.02, 0.26, vUv.y);

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(colour, alpha);
  }
`;

const RIM = 0.0018;

/** The photo as a solid layer, one unit high, lit from both sides like the logos. */
export function createPortrait(map: Texture, width: number, height: number) {
  // The shader works on the stored values, so the photo keeps its own colours.
  map.generateMipmaps = true;
  map.minFilter = LinearMipmapLinearFilter;
  map.magFilter = LinearFilter;

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    uniforms: {
      map: { value: map },
      texel: { value: new Vector2(1 / width, 1 / height) },
      // One step of the rim light, as a share of the photo's height.
      rim: { value: new Vector2((RIM * height) / width, RIM) },
      leftLight: { value: new Color() },
      rightLight: { value: new Color() },
      lamp: { value: new Vector2() },
      glow: { value: 0 },
      strength: { value: 1 },
      end: { value: 1 },
    },
  });
  const mesh = new Mesh(new PlaneGeometry(width / height, 1, 40, 72), material);
  return {
    mesh,
    paint({ left, right, rim, end }: (typeof looks)["dark"]["portrait"]) {
      const { uniforms } = material;
      (uniforms.leftLight!.value as Color).set(left).convertLinearToSRGB();
      (uniforms.rightLight!.value as Color).set(right).convertLinearToSRGB();
      uniforms.strength!.value = rim;
      uniforms.end!.value = end;
    },
    light(glow: number, x: number, y: number) {
      material.uniforms.glow!.value = glow;
      (material.uniforms.lamp!.value as Vector2).set(x, y);
    },
  };
}
