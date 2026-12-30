import { Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Grid, Line, OrbitControls, RoundedBox, Text, useCursor } from '@react-three/drei';
import { MathUtils } from 'three';
import { useSimulationStore } from '../store/useSimulationStore';
import { platformCapacity } from '../types/simulation';
import { FootShadow, SceneDesign, sceneDpr } from './SceneDesign';
import { useSceneTravel } from './useSceneTravel';

const spacing = 1.58;
const platformWidth = spacing * platformCapacity + 0.32;
const cameraPosition: [number, number, number] = [3.15, 5.1, 9.35];
const cameraFov = 32;
const noRaycast = () => null;
const slotX = (index: number) => (index - (platformCapacity - 1) / 2) * spacing;
const slotOutline: [number, number, number][] = [
  [-0.72, 0.085, -0.87], [0.72, 0.085, -0.87], [0.72, 0.085, 0.87],
  [-0.72, 0.085, 0.87], [-0.72, 0.085, -0.87],
];
const indices = Array.from({ length: platformCapacity }, (_, index) => index);
const lightColors = {
  background: '#f5f6fc', grid: '#d6d9ec', gridSection: '#d4d7e9',
  base: '#37384c', platform: '#e3e5ef', empty: '#f3f4fa', occupied: '#d8dcec',
  border: '#9a9db5', hover: '#eeebff', block: '#555675', selected: '#545294',
  selectedBorder: '#4b429f', active: '#b45649',
};
const darkColors: typeof lightColors = {
  background: '#202339', grid: '#3b425f', gridSection: '#454e70',
  base: '#24263d', platform: '#4b5270', empty: '#343953', occupied: '#454c68',
  border: '#8c93ad', hover: '#525579', block: '#626c93', selected: '#6560a7',
  selectedBorder: '#c9c2ff', active: '#b45649',
};

type RaisedBlockProps = {
  value: number;
  index: number;
  active: boolean;
  selected: boolean;
  select: (index: number) => void;
  hover: (index: number | null) => void;
  colors: typeof lightColors;
};

function RaisedBlock({ value, index, active, selected, select, hover, colors }: RaisedBlockProps) {
  const visible = index >= 0;
  const lastIndex = useRef(index);
  const travel = useSceneTravel([slotX(Math.max(visible ? index : lastIndex.current, 0)), visible ? 0 : 1.06, 0],
    { route: visible ? 'row' : undefined });

  useLayoutEffect(() => {
    const block = travel.ref.current;
    if (!block) return;
    if (visible) {
      lastIndex.current = index;
      block.visible = true;
    } else if (lastIndex.current < 0) {
      block.visible = false;
    }
  }, [index, travel.ref, visible]);

  useFrame(() => {
    const block = travel.ref.current;
    if (!visible && block && block.position.y >= 1.06) block.visible = false;
  });

  const text = String(value);
  return <group {...travel}>
    <RoundedBox args={[1.27, 0.82, 1.36]} radius={0.065} smoothness={2} position={[0, 0.49, 0]}
      raycast={visible ? undefined : noRaycast}
      onPointerOver={(event) => { event.stopPropagation(); hover(index); }}
      onPointerOut={() => hover(null)}
      onClick={(event) => { event.stopPropagation(); if (event.delta <= 5) select(index); }}>
      <meshStandardMaterial color={active ? colors.active : selected ? colors.selected : colors.block} roughness={0.58} metalness={0.09}/>
    </RoundedBox>
    <Suspense fallback={null}>
      <Text raycast={noRaycast} position={[0, 0.62, 0.685]} fontSize={Math.min(0.45, 1.16 / (0.59 * text.length))}
        color="#ffffff" anchorX="center" anchorY="middle">{text}</Text>
      <Text raycast={noRaycast} position={[0, 0.28, 0.686]} fontSize={0.24}
        color="#f0edf8" anchorX="center" anchorY="middle">int</Text>
    </Suspense>
  </group>;
}

function ArrayPlatform({ colors }: { colors: typeof lightColors }) {
  const { width, height } = useThree((state) => state.size);
  const lesson = useSimulationStore((state) => state.lesson);
  const step = useSimulationStore((state) => state.lesson.steps[state.currentStep]);
  const selectedIndex = useSimulationStore((state) => state.selectedIndex);
  const selectIndex = useSimulationStore((state) => state.selectIndex);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  useCursor(hoveredIndex !== null);

  // Keep each block mounted for the lesson so duplicate values still move independently.
  const blocks = useMemo(() => {
    const byId = new Map<number, number>();
    for (const { slots } of lesson.steps) {
      for (const block of slots) {
        if (block) byId.set(block.id, block.value);
      }
    }
    return [...byId];
  }, [lesson]);
  const viewWidth = 2 * Math.hypot(...cameraPosition) * Math.tan(MathUtils.degToRad(cameraFov / 2)) * width / Math.max(1, height);
  const scale = Math.min(1, viewWidth * 0.86 / platformWidth);

  return <group key={lesson.sample} scale={scale}>
    <FootShadow at={[0.24, -0.51, -0.11]} width={platformWidth + 1} depth={2.84} strength={0.7}/>
    <RoundedBox args={[platformWidth, 0.50, 2.14]} radius={0.055} smoothness={2} position={[0, -0.25, 0]} raycast={noRaycast}>
      <meshStandardMaterial color={colors.base} roughness={0.72}/>
    </RoundedBox>
    <RoundedBox args={[platformWidth, 0.09, 2.14]} radius={0.025} smoothness={2} position={[0, 0.035, 0]} raycast={noRaycast}>
      <meshStandardMaterial color={colors.platform} roughness={0.67}/>
    </RoundedBox>
    {indices.map((index) => {
      const empty = !step.slots[index];
      const active = step.activeIndices.includes(index);
      const selected = selectedIndex === index;
      const border = selected ? colors.selectedBorder : active ? colors.active : colors.border;
      return <group key={index} position={[slotX(index), 0, 0]}>
        <mesh position={[0, 0.081, 0]} rotation={[-Math.PI / 2, 0, 0]}
          onPointerOver={(event) => { event.stopPropagation(); setHoveredIndex(index); }}
          onPointerOut={() => setHoveredIndex(null)}
          onClick={(event) => { event.stopPropagation(); if (event.delta <= 5) selectIndex(index); }}>
          <planeGeometry args={[1.45, 1.75]}/>
          <meshBasicMaterial color={hoveredIndex === index ? colors.hover : empty ? colors.empty : colors.occupied}/>
        </mesh>
        <Line points={slotOutline} color={border} lineWidth={selected || active ? 2.2 : 1.2} raycast={noRaycast}
          dashed={empty && !selected && !active} dashSize={0.10} gapSize={0.07}/>
        {!empty && <FootShadow at={[0.07, 0.088, -0.04]} width={1.51} depth={1.62}/>}
        <Suspense fallback={null}>
          <Text raycast={noRaycast} position={[0, -0.24, 1.079]} fontSize={0.32}
            color={active ? '#ffc7b8' : '#ffffff'} anchorX="center" anchorY="middle">{index}</Text>
        </Suspense>
      </group>;
    })}
    {blocks.map(([id, fallback]) => {
      const index = step.slots.findIndex((block) => block?.id === id);
      return <RaisedBlock key={id} value={step.slots[index]?.value ?? fallback} index={index}
        active={step.activeIndices.includes(index)} selected={selectedIndex === index} select={selectIndex} hover={setHoveredIndex} colors={colors}/>;
    })}
  </group>;
}

export default function ArrayScene({ dark, visible }: { dark: boolean; visible: boolean }) {
  const colors = dark ? darkColors : lightColors;
  return <div className="scene-canvas">
    <Canvas camera={{ position: cameraPosition, fov: cameraFov }} gl={{ antialias: true }} dpr={sceneDpr} frameloop={visible ? 'demand' : 'never'}>
      <color attach="background" args={[colors.background]}/>
      <ambientLight intensity={1.12}/>
      <directionalLight position={[1, 6, 4]} intensity={1.78}/>
      <directionalLight position={[4, 3, -4]} intensity={dark ? 0.64 : 0.38}/>
      <Grid position={[0, -0.52, 0]} args={[34, 34]} cellSize={0.85} cellThickness={0.72}
        cellColor={colors.grid} sectionSize={4.25} sectionColor={colors.gridSection} sectionThickness={0.8}
        fadeDistance={22} fadeStrength={1.25}/>
      <SceneDesign dark={dark} environment={false}><ArrayPlatform colors={colors}/></SceneDesign>
      <OrbitControls enablePan={false} minDistance={7} maxDistance={18} maxPolarAngle={Math.PI / 2.2}/>
    </Canvas>
  </div>;
}
