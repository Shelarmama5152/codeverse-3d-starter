import { useLayoutEffect } from 'react';
import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { OrthographicCamera } from 'three';
import type { StackStep } from '../features/stack/stack';
import { FootShadow, Platform, SceneBlock, SceneDesign, SceneLabel, ScenePath, sceneDpr } from './SceneDesign';
import { useSceneTravel } from './useSceneTravel';

export const stackBase = -2.17;
const blockWidth = 1.78;
const blockHeight = 0.68;
const face = 0.585;
export const stackSlotY = (level: number) => stackBase + blockHeight / 2 + level * 0.75;

export function StackCamera({ wide = false, extraHeight = 0 }: { wide?: boolean; extraHeight?: number }) {
  const camera = useThree((state) => state.camera) as OrthographicCamera;
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const fit = Math.min(width / (wide ? 9.2 : 6.2), height / (6.25 + extraHeight));
  useLayoutEffect(() => {
    camera.zoom = fit;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, fit, invalidate]);
  useFrame(() => camera.updateMatrixWorld(), -0.5);
  return <OrbitControls target={[wide ? 0 : 0.35, 0.03 + extraHeight / 2, 0]} enableDamping={false} enablePan={false}
    minZoom={fit * 0.9} maxZoom={fit * 1.06}
    minAzimuthAngle={-0.25} maxAzimuthAngle={0.35} minPolarAngle={1.14} maxPolarAngle={1.47}/>;
}

export function StackBlock({ value, y, surface, active, fromY = y }: {
  value: string | number; y: number; surface: number; active: boolean; fromY?: number;
}) {
  const motion = useSceneTravel([0, y, 0], { from: [0, fromY, 0] });
  const text = String(value);

  return <group {...motion}>
    <FootShadow at={[0.05, -blockHeight / 2, 0]} width={1.91} depth={1.23} surface={surface} strength={0.84}/>
    <SceneBlock size={[blockWidth, blockHeight, 1.10]} finish={active ? 'active' : 'frame'} highlight={active} striped/>
    <SceneLabel at={[0, 0, face]} size={text.length > 7 ? 0.24 : 0.38} maxWidth={1.64} tone={active ? 'arrow' : 'ink'}>
      {text}
    </SceneLabel>
  </group>;
}

export function TopPointer({ index, level = index, compact = false }: { index: number; level?: number; compact?: boolean }) {
  const motion = useSceneTravel([0, index < 0 ? stackBase : stackSlotY(level), 0], { duration: 360 });
  return <group {...motion}>
    {index >= 0 && <ScenePath points={[[blockWidth / 2, 0, face], [compact ? 1.13 : 1.42, compact ? 0.27 : 0.15, face],
      [compact ? 1.32 : 1.80, compact ? 0.27 : 0.15, face]]}/>}
    <SceneLabel at={[compact ? 1.82 : 2.37, compact ? 0.27 : 0.15, face]} size={compact ? 0.25 : 0.32} tone="arrow">{`top = ${index}`}</SceneLabel>
  </group>;
}

export function StackSlot({ index, level = index, available, active, showFreeLabel = true }: {
  index: number; level?: number; available: boolean; active: boolean; showFreeLabel?: boolean;
}) {
  const y = stackSlotY(level);
  const x = blockWidth / 2;
  const low = y - blockHeight / 2;
  const high = y + blockHeight / 2;
  return <>
    <SceneLabel at={[-1.32, y, face]} size={0.27} tone={active ? 'arrow' : 'muted'}>{`[${index}]`}</SceneLabel>
    {available && <>
      <ScenePath points={[[-x, low, face], [-x, high, face], [x, high, face], [x, low, face], [-x, low, face]]}
        tone={active ? 'arrow' : 'outline'} width={active ? 2 : 1}/>
      {showFreeLabel && <SceneLabel at={[0, y + 0.10, face]} tone={active ? 'arrow' : 'muted'}>Free</SceneLabel>}
    </>}
  </>;
}

function StackDiagram({ step, capacity }: { step: StackStep; capacity: number }) {
  const { values, focus, floating } = step;
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => { invalidate(); }, [step, capacity, invalidate]);
  const top = values.length - 1;
  const blocks = values.map((value, level) => ({ value, y: stackSlotY(level), active: focus === level }));
  const floatingY = stackSlotY(values.length) + 1.02;
  if (floating) blocks.push({ value: floating.value, y: floatingY, active: true });
  const arrowEnd = floating?.direction === 'out' ? floatingY : stackSlotY(values.length) + 0.32;
  const arrowStart = floating?.direction === 'out' ? stackSlotY(values.length) + 0.32 : floatingY;
  const arrowTail = arrowEnd + (floating?.direction === 'out' ? -0.13 : 0.13);
  return <>
    <FootShadow at={[0.25, -2.62, -0.04]} width={5.2} depth={3.65}/>
    <Platform at={[0, stackBase, 0]} width={3.38} depth={2.55}/>
    {blocks.map(({ value, y, active }, level) => <StackBlock key={level} value={value} y={y}
      surface={level === 0 ? stackBase : stackSlotY(level - 1) + blockHeight / 2} active={active}/>)}
    {Array.from({ length: capacity }, (_, slot) =>
      <StackSlot key={slot} index={slot} available={slot > top} active={focus === slot}
        showFreeLabel={!floating || slot < values.length || slot > values.length + 1}/>)}
    <TopPointer index={top}/>
    {floating && <ScenePath width={2.6} points={[
      [-1.83, arrowStart, face], [-1.83, arrowEnd, face], [-1.99, arrowTail, face],
      [-1.83, arrowEnd, face], [-1.67, arrowTail, face],
    ]}/>}
  </>;
}

export default function StackScene({ dark, step, capacity, revision }: {
  dark: boolean; step: StackStep; capacity: number; revision: number;
}) {
  return <div className="scene-canvas lecture-scene stack-scene">
    <Canvas frameloop="demand" orthographic camera={{ near: 0.5, far: 65, position: [3.8, 5, 14] }}
      gl={{ antialias: true }} dpr={sceneDpr}
      fallback={<p className="scene-fallback">Use the stack summary and step explanation to follow the walkthrough.</p>}>
      <StackCamera extraHeight={Math.max(0, capacity - 5) * 0.75}/>
      <SceneDesign dark={dark}><StackDiagram key={revision} step={step} capacity={capacity}/></SceneDesign>
    </Canvas>
  </div>;
}
