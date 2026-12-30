import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Matrix4, type Group, type OrthographicCamera } from 'three';
import { growthCounts, growthRates, type GrowthStep, type LectureStep, type MemoryStep, type RecursionStep } from '../features/foundations/lectures';
import { ColumnGlow, FootShadow, HolographicRings, Platform, SceneBlock, SceneDesign, SceneLabel, ScenePath, sceneDpr, useSceneMotion } from './SceneDesign';
import { useSceneTravel } from './useSceneTravel';

function SceneCamera({ growth }: { growth: boolean }) {
  const camera = useThree((state) => state.camera) as OrthographicCamera;
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const fit = growth ? Math.min(width / 12.8, height / 4.65) : Math.min(width / 11.0, height / 7.15);
  const previousFit = useRef(0);
  const minZoom = fit * (width < 420 ? 0.94 : 0.84);
  const maxZoom = fit * 1.06;
  useLayoutEffect(() => {
    const ratio = previousFit.current ? camera.zoom / previousFit.current : 1;
    camera.zoom = MathUtils.clamp(fit * ratio, minZoom, maxZoom);
    camera.updateProjectionMatrix();
    previousFit.current = fit;
    invalidate();
  }, [camera, fit, invalidate, maxZoom, minZoom]);

  useFrame(() => camera.updateMatrixWorld(), -0.5);
  return <OrbitControls target={[0, growth ? -0.28 : 0.14, 0]} enableDamping={false} enablePan={false}
    minZoom={minZoom} maxZoom={maxZoom} zoomSpeed={0.7}
    minAzimuthAngle={-0.25} maxAzimuthAngle={0.35} minPolarAngle={1.14} maxPolarAngle={1.47}/>;
}

// Oblique projection keeps the front labels level and the right faces visible.
const oblique = new Matrix4().makeShear(0, 0, 0, 0, -0.36, 0);
const growthFinishes = ['constant', 'logarithmic', 'linear', 'quadratic'] as const;

function AppearingFrame({ children }: { children: ReactNode }) {
  const travel = useSceneTravel([0, 0, 0], { from: [0, 0.24, 0], duration: 365 });
  return <group {...travel}>{children}</group>;
}

function Growth({ step, inspect }: { step: GrowthStep; inspect: (index: number) => void }) {
  const { width, height } = useThree((state) => state.size);
  const yScale = Math.min(1, height * 12.2 / (width * 5.25));
  const floor = -1.57;
  const n = step.counts[2];
  const seriesLengths = [1, 3, 5, 6];
  return <group scale={[1, yScale, 1]}>
    <HolographicRings width={6.3} depth={2.7} at={[0.4, 0.7, -1.8]}/>
    <ScenePath tone="outline" width={1.4} points={[[-5.58, 1.32, 1.02], [-5.58, -2.27, 1.02], [5.65, -2.27, 1.02]]}/>
    <ScenePath tone="outline" width={1.4} points={[[-5.66, 1.15, 1.02], [-5.58, 1.32, 1.02], [-5.50, 1.15, 1.02]]}/>
    <ScenePath tone="outline" width={1.4} points={[[5.51, -2.19, 1.02], [5.65, -2.27, 1.02], [5.51, -2.35, 1.02]]}/>
    <SceneLabel at={[-4.22, 1.50, 1.02]} size={0.22}>Operations</SceneLabel>
    <SceneLabel at={[4.15, -2.57, 1.02]} size={0.22}>Input size (n)</SceneLabel>
    {growthRates.map((rate, index) => {
      const x = (index - 1.5) * 2.64;
      const count = step.counts[index];
      const length = Math.min(n, seriesLengths[index]);
      const peak = [0.41, 1.18, 2.18, 3.65][index] * Math.log2(count + 1) / Math.log2(growthCounts(32)[index] + 1);
      const focused = step.focus === index;
      return <group key={rate.label} position={[x, floor, 0]} onClick={(event) => {
        event.stopPropagation();
        if (event.delta < 5) inspect(index);
      }}>
        <group matrix={oblique} matrixAutoUpdate={false}>
          <FootShadow at={[0.40, -0.65, -0.18]} width={3.2} depth={1.98}/>
          <SceneBlock at={[0, -0.27, 0]} size={[2.18, 0.54, 1.32]} finish="cream" striped highlight={focused} hue={0.45}/>
          <HolographicRings width={1.86} depth={1.36} at={[0, -0.77, 0.38]}/>
          {Array.from({ length }, (_, i) => {
            const sample = Math.ceil(n * (i + 1) / length);
            const height = peak * growthCounts(sample)[index] / count;
            const barWidth = length === 1 ? 0.52 : Math.min(0.46, 1.90 / length);
            const barX = (i - (length - 1) / 2) * (barWidth + 0.06);
            const hue = length === 1 ? 0.25 : (i / (length - 1)) * (0.60 + 0.13 * index);
            return <group key={i} position={[barX, height / 2, 0]}>
              <FootShadow at={[barWidth * 0.27, -height / 2 + 0.009, -0.08]} width={barWidth * 2.2} depth={0.93}/>
              <ColumnGlow at={[0, 0, -0.27]} width={barWidth} height={height} hue={hue}/>
              <SceneBlock size={[barWidth, height, 0.51]} finish={growthFinishes[index]} highlight={focused} hue={hue}/>
            </group>;
          })}
          <SceneLabel at={[0, -0.24, 0.77]} size={0.35} tone={focused ? 'arrow' : 'ink'}>{rate.notation}</SceneLabel>
        </group>
      </group>;
    })}
  </group>;
}

function Memory({ step }: { step: MemoryStep }) {
  const positionFrame = (index: number) => index === 0 ? -0.73 : 1.51;
  const positionRow = (frame: number, row: number) => positionFrame(frame) + (frame === 0 ? 0.36 : -0.25) - row * 0.60;
  const references = step.frames.flatMap((frame, frameIndex) => frame.variables.flatMap((variable, row) => (
    variable.value === 'Box #1' ? [positionRow(frameIndex, row)] : []
  ))).sort((a, b) => b - a);
  return <>
    <FootShadow at={[-2.57, -2.62, -0.08]} width={4.52} depth={2.02} strength={0.64}/>
    <FootShadow at={[2.69, -2.62, -0.08]} width={3.84} depth={2.02} strength={0.64}/>
    <Platform at={[-2.7, -2.13, 0]} width={3.9}/>
    <Platform at={[2.55, -2.13, 0]} width={3.25}/>
    <SceneLabel at={[-2.7, 2.91, 0.39]} size={0.33} tone="arrow">Call stack</SceneLabel>
    <SceneLabel at={[2.55, 2.91, 0.39]} size={0.33} tone="arrow">Heap</SceneLabel>
    {step.frames.length === 0 && <SceneLabel at={[-2.7, -0.4, 0.35]} tone="muted">Stack empty</SceneLabel>}
    {step.frames.map((frame, index) => {
      const y = positionFrame(index);
      const active = index === step.frames.length - 1;
      return <AppearingFrame key={frame.method}>
        <SceneBlock at={[-2.7, y, 0]} size={[3.5, index === 0 ? 2.6 : 1.48, 0.51]} finish={active ? 'active' : 'frame'} highlight={active}/>
        <SceneLabel at={[-2.7, y + (index === 0 ? 0.93 : 0.35), 0.29]} size={0.31}>{frame.method}</SceneLabel>
        {frame.variables.map(({ name, value }, row) => <SceneLabel key={name} at={[-2.7, positionRow(index, row), 0.29]}>
          {name} = {value === 'Box #1' ? 'ref' : value}
        </SceneLabel>)}
        {frame.variables.length === 0 && <SceneLabel at={[-2.7, y + 0.1, 0.29]} tone="muted">No locals yet</SceneLabel>}
      </AppearingFrame>;
    })}
    {step.object ? <>
      <SceneBlock at={[2.55, 0.14, 0]} size={[2.8, 1.72, 0.55]} finish={step.object.eligible ? 'frame' : 'returned'}/>
      <SceneLabel at={[2.55, 0.6, 0.31]} size={0.35}>Box #1</SceneLabel>
      <SceneLabel at={[2.55, 0.05, 0.31]} size={0.31}>value = {step.object.value}</SceneLabel>
      {step.object.eligible && <SceneLabel at={[2.55, -0.45, 0.31]} tone="muted">Eligible for GC</SceneLabel>}
    </> : <SceneLabel at={[2.55, -0.4, 0.35]} tone="muted">No objects yet</SceneLabel>}
    {references.map((y, index) => {
      const targetY = 0.46 - index * 0.38;
      const corner = -0.51 + index * 0.48;
      const z = 0.37;
      return <group key={y}>
        <ScenePath points={[[-0.95, y, z], [corner, y, z], [corner, targetY, z], [1.15, targetY, z]]}/>
        <ScenePath points={[[0.94, targetY + 0.145, z], [1.15, targetY, z], [0.94, targetY - 0.145, z]]}/>
      </group>;
    })}
  </>;
}

function ReturnPulse({ step }: { step: RecursionStep }) {
  const packet = useRef<Group>(null);
  const previousDepth = useRef(step.calls.length);
  const animation = useRef<{ start: number; y: number } | null>(null);
  const { preference } = useSceneMotion();
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const returned = step.returned && step.answer === undefined && previousDepth.current === step.calls.length + 1;
    animation.current = returned && !preference.matches
      ? { start: performance.now(), y: -1.88 + step.calls.length * 0.82 }
      : null;
    previousDepth.current = step.calls.length;
    invalidate();
  }, [invalidate, preference, step]);

  useFrame(() => {
    if (!packet.current) return;
    const current = animation.current;
    const elapsed = current ? (performance.now() - current.start) / 360 : 1;
    packet.current.visible = Boolean(current) && elapsed < 1 && !preference.matches;
    if (!packet.current.visible || !current) {
      animation.current = null;
      return;
    }
    const p = MathUtils.smootherstep(elapsed, 0, 1);
    packet.current.position.set(MathUtils.lerp(0.20, 1.22, p),
      MathUtils.lerp(current.y, -0.18, p) + 0.27 * Math.sin(Math.PI * p), 0.52);
    packet.current.scale.setScalar(MathUtils.lerp(1, 0.6, p));
    invalidate();
  }, -1);

  return <group ref={packet} visible={false}>
    <SceneBlock size={[0.19, 0.18, 0.2]} finish="base" highlight/>
  </group>;
}

function Recursion({ step }: { step: RecursionStep }) {
  const narrow = useThree(({ size }) => size.width < 460);
  const frameWidth = narrow ? 5.25 : 4.2;
  return <>
    <FootShadow at={[-1.76, -2.62, -0.08]} width={frameWidth + 0.9} depth={2.01} strength={0.66}/>
    <FootShadow at={[2.84, -2.62, -0.08]} width={3.83} depth={2.01} strength={0.66}/>
    <SceneLabel at={[-1.9, 2.32, 0.29]} size={0.34} tone="arrow">Factorial stack</SceneLabel>
    <Platform at={[-1.9, -2.24, 0]} width={frameWidth + 0.31} depth={1.41}/>
    <Platform at={[2.7, -2.24, 0]} width={3.19} depth={1.41}/>
    {step.calls.length === 0 && <SceneLabel at={[-1.9, -1.59, 0.31]} tone="muted">Stack empty</SceneLabel>}
    {step.calls.map((argument, index) => {
      const y = -1.88 + index * 0.82;
      const top = index === step.calls.length - 1;
      const state = !top ? 'waiting' : step.baseCase ? 'base case' : step.returned ? `× ${step.returned.value}` : 'active';
      return <AppearingFrame key={argument}>
        <SceneBlock at={[-1.9, y, 0]} size={[frameWidth, 0.69, 0.51]} finish={top ? (step.baseCase ? 'base' : 'active') : 'frame'} highlight={top}/>
        <SceneLabel at={[-1.9, y, 0.31]} size={0.28} tone={top ? 'arrow' : 'ink'}>{`factorial(${argument}) · ${state}`}</SceneLabel>
      </AppearingFrame>;
    })}
    <SceneBlock at={[2.7, 0, 0]} size={[2.85, 1.57, 0.56]} finish={step.returned ? 'returned' : 'frame'} highlight={step.answer !== undefined}/>
    <SceneLabel at={[2.7, 0.38, 0.31]} size={0.28} tone="arrow">{step.answer !== undefined ? 'Answer' : 'Last return'}</SceneLabel>
    <SceneLabel at={[2.7, -0.22, 0.31]} size={0.36}>{step.returned?.value ?? '—'}</SceneLabel>
    <ReturnPulse step={step}/>
  </>;
}

export default function LectureScene({ step, dark, inspect }: {
  step: LectureStep; dark: boolean; inspect: (index: number) => void;
}) {
  const growth = step.kind === 'growth';
  return <div className={`scene-canvas lecture-scene lecture-scene-${step.kind}`}>
    <Canvas frameloop="demand" orthographic camera={{ near: 0.5, far: 65, position: growth ? [0, 5.8, 14] : [3.8, 5.0, 14] }} gl={{ antialias: true }} dpr={sceneDpr}
      fallback={<p className="scene-fallback">Use the step summary below to follow the walkthrough.</p>}>
      <SceneCamera growth={growth}/>
      <SceneDesign dark={dark}>
        {step.kind === 'growth' && <Growth step={step} inspect={inspect}/>}
        {step.kind === 'memory' && <Memory step={step}/>}
        {step.kind === 'recursion' && <Recursion step={step}/>}
      </SceneDesign>
    </Canvas>
  </div>;
}
