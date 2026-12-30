import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Grid, Line } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  AdditiveBlending, Color, DoubleSide, MathUtils, PlaneGeometry, Vector3,
  type OrthographicCamera, type AmbientLight, type DirectionalLight, type Group,
  type Mesh, type MeshBasicMaterial, type MeshStandardMaterial, type ShaderMaterial,
} from 'three';
import { appearance, themeDuration } from '../theme';

export type Point = [number, number, number];
export const sceneDpr: [number, number] = [1, 1.65];
type Swatch = keyof typeof appearance.light.scene;
const swatches = Object.fromEntries((Object.keys(appearance.light.scene) as Swatch[]).map((key) => [
  key, [new Color(appearance.light.scene[key]), new Color(appearance.dark.scene[key])],
])) as Record<Swatch, [Color, Color]>;

function paint(color: Color, key: Swatch, mix: number) {
  return color.lerpColors(...swatches[key], mix);
}

type Motion = { mix: { value: number }; preference: MediaQueryList };
const SceneMotion = createContext<Motion | null>(null);
export function useSceneMotion() {
  return useContext(SceneMotion)!;
}

export function SceneDesign({ dark, children, environment = true }: { dark: boolean; children: ReactNode; environment?: boolean }) {
  const [motion] = useState(() => ({
    mix: { value: dark ? 1 : 0 },
    preference: window.matchMedia('(prefers-reduced-motion: reduce)'),
  }));
  const transition = useRef<{ from: number; to: number; start: number } | null>(null);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const to = dark ? 1 : 0;
    if (motion.preference.matches || motion.mix.value === to) {
      motion.mix.value = to;
      transition.current = null;
    } else {
      transition.current = { from: motion.mix.value, to, start: performance.now() };
    }
    invalidate();
  }, [dark, invalidate, motion]);

  useFrame(() => {
    const pending = transition.current;
    if (!pending) return;
    const elapsed = (performance.now() - pending.start) / themeDuration;
    const finished = elapsed >= 1 || motion.preference.matches;
    motion.mix.value = finished ? pending.to : MathUtils.lerp(pending.from, pending.to, MathUtils.smoothstep(elapsed, 0, 1));
    if (finished) transition.current = null;
    else invalidate();
  }, -2);

  return <SceneMotion.Provider value={motion}>
    {environment && <SceneEnvironment/>}
    {children}
  </SceneMotion.Provider>;
}

const shadowVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const shadowFragment = `
  varying vec2 vUv;
  uniform float strength, theme;
  void main() {
    vec2 p = abs((vUv - 0.5) * 2.0);
    vec2 spread = p * p;
    float falloff = length(spread);
    float contact = 1.0 - smoothstep(0.0, 0.46, falloff);
    float penumbra = 1.0 - smoothstep(0.07, 1.0, falloff);
    vec3 tint = mix(vec3(0.14, 0.076, 0.045), vec3(0.075, 0.125, 0.23), theme);
    gl_FragColor = vec4(tint, strength * (0.48 * contact + 0.52 * penumbra));
  }
`;
const ignoreRaycast = () => null;
const shadowPlane = new PlaneGeometry();

function SceneEnvironment() {
  const { mix } = useSceneMotion();
  const scene = useThree((state) => state.scene);
  const background = useMemo(() => new Color(), []);
  const ambient = useRef<AmbientLight>(null);
  const key = useRef<DirectionalLight>(null);
  const rim = useRef<DirectionalLight>(null);
  const grid = useRef<Mesh>(null);
  const shadow = useMemo(() => ({ strength: { value: 0.16 }, theme: mix }), [mix]);

  useLayoutEffect(() => {
    scene.background = paint(background, 'background', mix.value);
    return () => { scene.background = null; };
  }, [background, mix, scene]);

  useFrame(() => {
    const p = mix.value;
    paint(background, 'background', p);
    if (ambient.current && key.current && rim.current) {
      paint(ambient.current.color, 'ambient', p);
      paint(key.current.color, 'key', p);
      paint(rim.current.color, 'rim', p);
      ambient.current.intensity = MathUtils.lerp(1.12, 0.90, p);
      key.current.intensity = MathUtils.lerp(2.08, 1.31, p);
      rim.current.intensity = MathUtils.lerp(0.45, 1.55, p);
    }
    const uniforms = (grid.current?.material as ShaderMaterial | undefined)?.uniforms;
    if (uniforms) {
      paint(uniforms.cellColor.value, 'grid', p);
      paint(uniforms.sectionColor.value, 'gridMajor', p);
    }
    shadow.strength.value = MathUtils.lerp(0.18, 0.16, p);
  }, -1);

  return <>
    <ambientLight ref={ambient}/>
    <directionalLight ref={key} position={[-3, 7, 5]}/>
    <directionalLight ref={rim} position={[5, 4, -6]}/>
    <Grid ref={grid} rotation={[0, 0.66, 0]} args={[40, 40]} position={[0, -2.65, 0]} cellSize={0.61} cellThickness={0.81}
      sectionSize={2.8} sectionThickness={0.94} fadeDistance={27} fadeStrength={1.4} side={DoubleSide} raycast={ignoreRaycast}/>
    <mesh geometry={shadowPlane} position={[0, -2.64, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[12, 5.4, 1]} raycast={ignoreRaycast}>
      <shaderMaterial uniforms={shadow} vertexShader={shadowVertex} fragmentShader={shadowFragment} transparent depthWrite={false}/>
    </mesh>
  </>;
}

export function SceneLabel({ children, at, tone = 'ink', size = 0.25, maxWidth }: {
  children: ReactNode; at: Point; tone?: 'ink' | 'muted' | 'arrow'; size?: number; maxWidth?: number;
}) {
  const anchor = useRef<Group>(null);
  const parent = useThree((state) => state.gl.domElement.parentElement);
  const [element] = useState(() => document.createElement('span'));
  const projected = useMemo(() => new Vector3(), []);
  const previous = useRef({ x: NaN, y: NaN, font: NaN, width: NaN });
  const bounds = useRef({ width: 0, height: 0, dirty: true });
  const invalidate = useThree((state) => state.invalidate);
  const value = Array.isArray(children) ? children.join('') : String(children);

  useLayoutEffect(() => {
    element.setAttribute('aria-hidden', 'true');
    element.hidden = true;
    parent?.appendChild(element);
    return () => element.remove();
  }, [element, parent]);

  useLayoutEffect(() => {
    element.className = `scene-label label-${tone}`;
    if (element.textContent !== value) {
      element.hidden = true;
      element.textContent = value;
      bounds.current.dirty = true;
    }
    invalidate();
  }, [element, tone, value, invalidate]);

  useLayoutEffect(() => {
    if (maxWidth === undefined) return;
    element.style.whiteSpace = 'normal';
    element.style.overflowWrap = 'anywhere';
    element.style.textAlign = 'center';
  }, [element, maxWidth]);

  // Only the anchor moves in 3D. The browser typesets the glyphs at their final pixel size.
  useFrame(({ camera, size: viewport }) => {
    if (!anchor.current) return;
    anchor.current.getWorldPosition(projected).project(camera);
    const x = (projected.x + 1) * viewport.width / 2;
    const y = (1 - projected.y) * viewport.height / 2;
    if (projected.z < -1 || projected.z > 1 || x < -12 || y < -12 || x > viewport.width + 12 || y > viewport.height + 12) {
      element.hidden = true;
      return;
    }
    const font = Math.round(MathUtils.clamp(size * (camera as OrthographicCamera).zoom, 11, size >= 0.32 ? 21 : 17));
    const last = previous.current;
    const label = bounds.current;
    if (element.hidden) element.hidden = false;
    if (font !== last.font) {
      element.style.fontSize = `${font}px`;
      label.dirty = true;
    }
    if (maxWidth !== undefined) {
      const width = Math.round(maxWidth * (camera as OrthographicCamera).zoom);
      if (width !== last.width) {
        element.style.width = `${width}px`;
        last.width = width;
        label.dirty = true;
      }
    }
    if (label.dirty) {
      label.width = element.offsetWidth;
      label.height = element.offsetHeight;
      label.dirty = false;
    }
    const left = Math.round(MathUtils.clamp(x, label.width / 2 + 2, viewport.width - label.width / 2 - 2));
    const top = Math.round(MathUtils.clamp(y, label.height / 2 + 2, viewport.height - label.height / 2 - 2));
    if (left !== last.x) element.style.left = `${left}px`;
    if (top !== last.y) element.style.top = `${top}px`;
    last.x = left;
    last.y = top;
    last.font = font;
  });
  return <group ref={anchor} position={at}/>;
}

export function ScenePath({ points, tone = 'arrow', width = 2 }: {
  points: Point[]; tone?: 'arrow' | 'outline' | 'violet'; width?: number;
}) {
  const line = useRef<ComponentRef<typeof Line>>(null);
  const { mix } = useSceneMotion();
  useFrame(() => {
    if (line.current) paint(line.current.material.color, tone, mix.value);
  });
  return <Line ref={line} points={points} lineWidth={width} toneMapped={false} raycast={ignoreRaycast}/>;
}

// The shared unit mesh keeps CPU hit-testing and the original block bounds intact.
const box = new RoundedBoxGeometry(1, 1, 1, 2, 0.12);
const finishes = {
  cream: { edge: 'cyan', opacity: 0.90 },
  lower: { edge: 'violet', opacity: 0.92 },
  frame: { edge: 'cyan', opacity: 0.63 },
  active: { edge: 'cyan', opacity: 0.76 },
  base: { edge: 'violet', opacity: 0.79 },
  returned: { edge: 'violet', opacity: 0.68 },
  constant: { edge: 'violet', opacity: 0.64 },
  logarithmic: { edge: 'cyan', opacity: 0.66 },
  linear: { edge: 'cyan', opacity: 0.63 },
  quadratic: { edge: 'violet', opacity: 0.68 },
} as const satisfies Record<string, { edge: Swatch; opacity: number }>;

export function SceneBlock({ at = [0, 0, 0], size, finish = 'frame', highlight = false, striped = false, hue = 0.38 }: {
  at?: Point; size: Point; finish?: keyof typeof finishes; highlight?: boolean; striped?: boolean; hue?: number;
}) {
  const { mix } = useSceneMotion();
  const face = useRef<MeshStandardMaterial>(null);
  const { edge: edgeTone, opacity } = finishes[finish];
  const [width, height, depth] = size;
  const dimensions = useMemo(() => ({ value: new Vector3() }), []);
  useLayoutEffect(() => { dimensions.value.set(width, height, depth); }, [dimensions, width, height, depth]);
  const tint = useRef({ value: hue }).current;
  const edgeColor = useRef({ value: new Color() }).current;
  useLayoutEffect(() => { tint.value = hue; }, [hue, tint]);
  const styleFaces: MeshStandardMaterial['onBeforeCompile'] = useCallback((shader) => {
    shader.uniforms.uThemeMix = mix;
    shader.uniforms.uHue = tint;
    shader.uniforms.uBlockSize = dimensions;
    shader.uniforms.uStriped = { value: striped ? 1 : 0 };
    shader.uniforms.uEdgeColor = edgeColor;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uBlockSize; varying vec3 vBox, vSide;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal *= uBlockSize;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float radius = min(0.065, 0.23 * min(uBlockSize.x, min(uBlockSize.y, uBlockSize.z)));
        transformed = (sign(position) * (uBlockSize * 0.5 - radius) + normal * radius) / uBlockSize;
        vBox = transformed;
        vSide = abs(normal);
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uThemeMix, uStriped, uHue; uniform vec3 uBlockSize, uEdgeColor; varying vec3 vBox, vSide;')
      .replace('#include <opaque_fragment>', ` 
        vec3 d = max((0.5 - abs(vBox)) * uBlockSize, vec3(0.0));
        float dist = min(max(d.x, d.y), min(max(d.x, d.z), max(d.y, d.z)));
        float radius = min(0.065, 0.23 * min(uBlockSize.x, min(uBlockSize.y, uBlockSize.z)));
        float bevel = 1.0 - smoothstep(0.26, 1.42, dist / radius);
        float edge = 1.0 - smoothstep(0.34, 0.61, dist / radius);
        vec3 view = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
        float grazing = 1.0 - clamp(dot(normal, view), 0.0, 1.0);
        float rim = bevel * grazing * grazing;
        float bias = clamp(uHue + vBox.x*0.32 + vSide.x*0.18 + vBox.y*0.14, 0.0, 1.0);
        vec3 neon = mix(vec3(0.0,0.72,1.0), vec3(0.65,0.015,1.0), smoothstep(0.12,0.91,bias));
        float reflection = 1.0 - smoothstep(0.0, 0.36, abs(vBox.y + vBox.x * 0.16 - 0.29));
        vec3 lab = outgoingLight * 0.46 + neon * (0.10 + 0.22 * vSide.y + 0.27 * bevel)
          + mix(neon, uEdgeColor, 0.54) * (0.82 * edge + 0.39 * rim + 0.13 * reflection);
        float phase = (vBox.z*uBlockSize.z + vBox.y*uBlockSize.y*0.7)*44.0;
        float footprint = max(fwidth(phase), 0.001);
        float hatch = 0.5 + 0.5*sin(phase)*(1.0 - smoothstep(0.3, 5.0, footprint));
        vec3 paper = mix(diffuseColor.rgb, vec3(1.0,0.96,0.88), 0.62*vSide.y);
        paper *= vec3(1.0, 1.0 - 0.28*vSide.x, 1.0 - 0.39*vSide.x);
        paper *= 1.0 - (0.5-vBox.y)*0.17*(1.0-vSide.y);
        paper = mix(paper, clamp(outgoingLight, vec3(0.0), vec3(1.0)), 0.25);
        paper = mix(paper, mix(vec3(0.75,0.26,0.16), vec3(1.0,0.62,0.41), hatch), uStriped*vSide.x*vSide.x);
        paper = mix(paper, vec3(1.0,0.96,0.88), bevel * (1.0-grazing) * 0.27);
        paper = mix(paper, uEdgeColor, max(0.58 * edge, 0.72 * rim));
        diffuseColor.a = mix(diffuseColor.a, 1.0, uThemeMix * bevel * 0.45);
        outgoingLight = mix(paper, lab, uThemeMix);
        #include <opaque_fragment>
      `);
  }, [dimensions, edgeColor, mix, striped, tint]);

  useFrame(() => {
    const p = mix.value;
    if (face.current) {
      paint(face.current.color, finish, p);
      paint(face.current.emissive, finish, p);
      face.current.opacity = MathUtils.lerp(1, opacity, p);
      face.current.roughness = MathUtils.lerp(0.66, 0.31, p);
      face.current.metalness = MathUtils.lerp(0.02, 0.21, p);
      face.current.emissiveIntensity = MathUtils.lerp(highlight ? 0.10 : 0.02, highlight ? 0.62 : 0.24, p);
      edgeColor.value.lerpColors(highlight ? swatches.stripe[0] : swatches.outline[0], swatches[edgeTone][1], p);
    }
  });
  return <group position={at} scale={size}>
    <mesh geometry={box}>
      <meshStandardMaterial ref={face} transparent toneMapped={false} onBeforeCompile={styleFaces}/>
    </mesh>
  </group>;
}

export function FootShadow({ at, width, depth, surface, strength = 1 }: { at: Point; width: number; depth: number; surface?: number; strength?: number }) {
  const { mix } = useSceneMotion();
  const shadow = useRef<Mesh>(null);
  const parentPosition = useMemo(() => new Vector3(), []);
  const uniforms = useMemo(() => ({ strength: { value: 0 }, theme: mix }), [mix]);
  useFrame(() => {
    const mesh = shadow.current;
    let spread = 1;
    let opacity = MathUtils.lerp(0.43, 0.25, mix.value) * strength;
    if (surface !== undefined && mesh?.parent) {
      const parentY = mesh.parent.getWorldPosition(parentPosition).y;
      const gap = Math.max(0, parentY + at[1] - surface);
      mesh.position.y = surface - parentY + 0.012;
      spread += 0.30 * Math.min(1.8, gap);
      opacity /= 1 + 3.1 * gap;
    }
    mesh?.scale.set(width * spread, depth * spread, 1);
    uniforms.strength.value = opacity;
  }, -0.75);
  return <mesh ref={shadow} geometry={shadowPlane} position={at} rotation={[-Math.PI / 2, 0, 0]} raycast={ignoreRaycast}>
    <shaderMaterial uniforms={uniforms} vertexShader={shadowVertex} fragmentShader={shadowFragment} transparent depthWrite={false}/>
  </mesh>;
}

const haloFragment = `
  varying vec2 vUv;
  uniform vec3 tint;
  uniform vec3 extent;
  uniform float blend;
  void main() {
    vec2 outside = max((abs(vUv - 0.5) - 0.5) * extent.xy + extent.z, 0.0);
    float glow = exp(-4.0 * length(outside) / extent.z);
    gl_FragColor = vec4(tint, blend * glow * 0.56);
    #include <colorspace_fragment>
  }
`;

// A small camera-facing glow per column keeps the rest of the diagram sharp.
export function ColumnGlow({ at, width, height, hue }: { at: Point; width: number; height: number; hue: number }) {
  const { mix } = useSceneMotion();
  const pad = 0.22;
  const uniforms = useMemo(() => ({
    blend: mix, tint: { value: new Color('#00bfff').lerp(new Color('#ac2eff'), hue) },
    extent: { value: new Vector3(width + pad * 2, height + pad * 2, pad) },
  }), [mix, hue, width, height]);
  return <mesh position={at} renderOrder={-1} raycast={ignoreRaycast}>
    <planeGeometry args={[uniforms.extent.value.x, uniforms.extent.value.y]}/>
    <shaderMaterial uniforms={uniforms} vertexShader={shadowVertex} fragmentShader={haloFragment}
      transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false}/>
  </mesh>;
}

export function HolographicRings({ width, depth, at = [0, 0.013, 0] }: { width: number; depth: number; at?: Point }) {
  const { mix } = useSceneMotion();
  const outer = useRef<MeshBasicMaterial>(null);
  const inner = useRef<MeshBasicMaterial>(null);
  const rings = useRef<Group>(null);
  useFrame(() => {
    if (outer.current && inner.current && rings.current) {
      rings.current.visible = mix.value > 0.005;
      paint(outer.current.color, 'ring', mix.value);
      inner.current.color.copy(outer.current.color);
      outer.current.opacity = 0.72 * mix.value;
      inner.current.opacity = 0.52 * mix.value;
    }
  });
  return <group ref={rings} position={at} rotation={[-Math.PI / 2, 0, 0]} scale={[width / 2, depth / 2, 1]}>
    <mesh raycast={ignoreRaycast}>
      <ringGeometry args={[0.86, 0.875, 64]}/>
      <meshBasicMaterial ref={outer} transparent depthWrite={false} toneMapped={false} side={DoubleSide}/>
    </mesh>
    <mesh raycast={ignoreRaycast}>
      <ringGeometry args={[0.71, 0.722, 64]}/>
      <meshBasicMaterial ref={inner} transparent depthWrite={false} toneMapped={false} side={DoubleSide}/>
    </mesh>
  </group>;
}

export function Platform({ at, width, depth = 1.55 }: { at: Point; width: number; depth?: number }) {
  return <group position={at}>
    <SceneBlock at={[0, -0.27, 0]} size={[width + 0.12, 0.12, depth + 0.15]} finish="lower"/>
    <SceneBlock at={[0, -0.125, 0]} size={[width, 0.25, depth]} finish="cream" striped/>
    <HolographicRings width={width} depth={depth}/>
  </group>;
}
