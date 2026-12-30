import { useLayoutEffect, type ReactNode } from 'react';
import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { OrthographicCamera } from 'three';
import { endSlots, type Frame, type GraphFrame, type QueueEntry } from '../features/queue/model';
import { FootShadow, Platform, SceneBlock, SceneDesign, SceneLabel, ScenePath, sceneDpr, type Point } from './SceneDesign';
import { useSceneTravel } from './useSceneTravel';

const spacing = 1.56;
const blockWidth = 1.32;
const blockDepth = 0.83;

function Camera({ widthNeeded, heightNeeded, ring }: { widthNeeded: number; heightNeeded: number; ring: boolean }) {
  const camera = useThree((state) => state.camera) as OrthographicCamera;
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const zoom = Math.min(width / widthNeeded, height / heightNeeded);
  const minZoom = zoom * 0.9;
  const maxZoom = zoom * 1.04;
  useLayoutEffect(() => {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, zoom, invalidate]);
  useFrame(() => {
    // Keep the fitted projection if the canvas is briefly remeasured during a theme switch.
    if (camera.zoom < minZoom || camera.zoom > maxZoom) {
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  }, -0.5);
  return <OrbitControls enableDamping={false} enablePan={false} minZoom={minZoom} maxZoom={maxZoom}
    minAzimuthAngle={-0.20} maxAzimuthAngle={0.30} minPolarAngle={ring ? 0.73 : 1.08} maxPolarAngle={ring ? 1.13 : 1.44}/>;
}

function Move({ to, from, route, children }: { to: Point; from?: Point; route?: 'row' | 'transfer'; children: ReactNode }) {
  const travel = useSceneTravel(to, { from, route });
  return <group {...travel}>{children}</group>;
}

function compact(value: string, limit: number) {
  return value.length > limit ? `${value.slice(0, limit - 1)}…` : value;
}

function ValueBlock({ entry, active, narrow }: { entry: QueueEntry; active: boolean; narrow: boolean }) {
  const value = compact(entry.label ?? String(entry.value), narrow ? 5 : 9);
  const detail = entry.priority === undefined ? entry.detail : `p=${entry.priority}`;
  return <>
    <SceneBlock size={[blockWidth, 0.64, blockDepth]} finish={active ? 'active' : 'frame'} highlight={active}/>
    <SceneLabel at={[0, detail ? 0.12 : 0, 0.43]} size={0.33} maxWidth={1.23} tone={active ? 'arrow' : 'ink'}>{value}</SceneLabel>
    {detail && <SceneLabel at={[0, -0.15, 0.44]} size={0.21} maxWidth={1.23} tone="muted">
      {compact(detail, narrow ? 5 : 10)}
    </SceneLabel>}
  </>;
}

function Marker({ at, name, level }: { at: Point; name: string; level: number }) {
  const [x, y, z] = at;
  return <Move to={[x, y + level, z + 0.47]}>
    <ScenePath points={[[0, -0.32, 0], [0, -0.12, 0]]}/>
    <SceneLabel at={[0, 0, 0]} size={0.28} tone="arrow">{name}</SceneLabel>
  </Move>;
}

function Direction({ x, y, direction, disabled, label }: { x: number; y: number; direction: 1 | -1; disabled: boolean; label: string }) {
  const tip = x + 0.37 * direction;
  const tail = x - 0.37 * direction;
  return <>
    <ScenePath points={[[tail, y, 0.36], [tip, y, 0.36], [tip - 0.16 * direction, y + 0.11, 0.36],
      [tip, y, 0.36], [tip - 0.16 * direction, y - 0.11, 0.36]]} tone={disabled ? 'outline' : 'arrow'} width={disabled ? 1 : 2}/>
    <SceneLabel at={[x, y + 0.20, 0.38]} tone={disabled ? 'muted' : 'arrow'} size={0.22}>{label}</SceneLabel>
  </>;
}

function Graph({ vertices, edges, seen, active }: GraphFrame) {
  const points: Point[] = Array.from({ length: vertices }, (_, i) => {
    const angle = 2 * Math.PI * i / vertices;
    return [Math.sin(angle) * 2.55, 1.43 + Math.cos(angle) * 1.08, 0];
  });
  return <>
    {edges.map(([a, b]) => <ScenePath key={`${a}-${b}`} points={[points[a], points[b]]}
      tone={a === active || b === active ? 'arrow' : 'outline'} width={1.5}/>)}
    {points.map((point, i) => <group key={i} position={point}>
      <SceneBlock size={[0.82, 0.53, 0.54]} finish={seen.includes(i) ? 'active' : 'frame'} highlight={active === i}/>
      <SceneLabel at={[0, 0, 0.30]} size={0.31} tone={active === i ? 'arrow' : 'ink'}>{i}</SceneLabel>
    </group>)}
  </>;
}

function Board({ frame }: { frame: Frame }) {
  const { queue, motion, graph } = frame;
  const capacity = queue.slots.length;
  const ring = queue.kind === 'circular';
  const deque = queue.kind === 'deque';
  const edge = capacity * spacing / 2;
  const y = graph ? -2.12 : -0.72;
  const narrow = useThree((state) => state.size.width < 460) && capacity > 4;
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => { invalidate(); }, [frame, invalidate]);
  const radius = capacity === 1 ? 0 : Math.max(1.61, capacity * 0.41);
  const start = deque && queue.size ? queue.front : 0;
  const position = (index: number): Point => {
    const angle = index * 2 * Math.PI / capacity;
    const offset = (index - start + capacity) % capacity;
    return ring ? [Math.sin(angle) * radius, y, -Math.cos(angle) * radius]
      : [(offset - (capacity - 1) / 2) * spacing, y, 0];
  };
  const up = (at: Point): Point => [at[0], at[1] + 0.38, at[2]];
  const away = (at: Point): Point => [
    at[0] + (ring || motion?.end === 'priority' ? 0 : motion?.end === 'front' ? -0.65 : 0.65),
    at[1] + 0.85, at[2] + (ring ? 0.42 : 0.08),
  ];
  const { front, rear } = endSlots(queue);
  const blocks = queue.slots.flatMap((entry, slot) => entry ? [{ entry, slot, leaving: false }] : []);
  if (motion?.kind === 'exit') blocks.push({ entry: motion.entry, slot: motion.slot, leaving: true });

  return <>
    {graph && <Graph {...graph}/>}
    {!ring && <FootShadow at={[0.22, -2.62, 0.02]} width={2 * edge + 0.9} depth={2.28} strength={graph ? 0.72 : 0.31}/>}
    {!ring && <Platform at={[0, y, 0]} width={2 * edge + 0.13} depth={1.24}/>}
    {queue.slots.map((entry, index) => {
      const active = frame.focus?.includes(index);
      return <Move key={index} to={position(index)} route={deque ? 'row' : undefined}>
        {ring && <>
          <FootShadow at={[0.13, -0.345, -0.06]} width={1.83} depth={1.48} strength={0.58}/>
          <Platform at={[0, 0, 0]} width={1.45} depth={1.17}/>
        </>}
        <SceneLabel at={[0, -0.15, 0.64]} tone={active ? 'arrow' : 'ink'} size={0.29}>{`[${index}]`}</SceneLabel>
        {!entry && motion?.slot !== index && <SceneLabel at={[0, 0.18, 0.46]} tone="muted" size={0.23}>Free</SceneLabel>}
      </Move>;
    })}
    {blocks.map(({ entry, slot, leaving }) => {
      const at = up(leaving && deque && motion?.end === 'front' ? [-(capacity - 1) * spacing / 2, y, 0] : position(slot));
      const entering = motion?.kind === 'enter' && motion.entry.id === entry.id;
      return <Move key={entry.id} to={leaving ? away(at) : at} from={entering ? away(at) : undefined}
        route={ring ? undefined : entering || leaving ? 'transfer' : 'row'}>
        <FootShadow at={[0.06, -0.32, 0]} width={1.55} depth={1.04} surface={y}/>
        <ValueBlock entry={entry} active={leaving || slot === front && queue.kind === 'priority' || !!frame.focus?.includes(slot)} narrow={narrow}/>
      </Move>;
    })}
    {front >= 0 && <Marker at={position(front)} name={queue.kind === 'priority' ? 'NEXT' : 'FRONT'} level={graph ? 0.92 : 1.02}/>}
    {rear >= 0 && queue.kind !== 'priority' && <Marker at={position(rear)} name="REAR" level={front === rear ? 1.52 : 1.04}/>}
    {deque && <>
      <Direction x={-edge - 0.63} y={y + 0.55} direction={1} disabled={queue.restriction === 'input'} label="IN"/>
      <Direction x={-edge - 0.63} y={y - 0.13} direction={-1} disabled={false} label="OUT"/>
      <Direction x={edge + 0.63} y={y + 0.55} direction={-1} disabled={false} label="IN"/>
      <Direction x={edge + 0.63} y={y - 0.13} direction={1} disabled={queue.restriction === 'output'} label="OUT"/>
    </>}
  </>;
}

export default function QueueScene({ frame, dark, revision }: { frame: Frame; dark: boolean; revision: number }) {
  const { queue, graph } = frame;
  const ring = queue.kind === 'circular';
  const width = ring ? Math.max(7, queue.slots.length * 0.82 + 2.4)
    : Math.max(6.1, queue.slots.length * spacing + (queue.kind === 'deque' ? 3.5 : 1.8));
  return <div className="scene-canvas lecture-scene queue-scene">
    <Canvas frameloop="demand" orthographic camera={{ near: 0.5, far: 65, position: ring ? [1.7, 9.2, 11] : [2.6, 4.5, 14] }}
      gl={{ antialias: true }} dpr={sceneDpr} fallback={<p className="scene-fallback">Use the indexed slots and walkthrough below.</p>}>
      <Camera widthNeeded={width} heightNeeded={graph || ring ? 6.7 : 4.7} ring={ring}/>
      <SceneDesign dark={dark}><Board key={revision} frame={frame}/></SceneDesign>
    </Canvas>
  </div>;
}
