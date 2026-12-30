import { useLayoutEffect } from 'react';
import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { OrthographicCamera } from 'three';
import type { Row } from '../features/arrays-and-strings/course';
import { FootShadow, Platform, SceneBlock, SceneDesign, SceneLabel, sceneDpr, type Point } from './SceneDesign';
import { useSceneTravel } from './useSceneTravel';

const spacing = 1.61;
const depth = 1.12;
const rowY = (index: number, total: number) => (Math.max(total, 2) / 2 - 0.5 - index) * 1.98 - (total === 1 ? 0.98 : 0.39);
const slotX = (index: number, columns: number) => (index - (columns - 1) / 2) * spacing;

function SequenceCamera({ columns, rowCount }: { columns: number; rowCount: number }) {
  const camera = useThree((state) => state.camera) as OrthographicCamera;
  const { width, height } = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const fit = Math.min(width / (columns * spacing + 1.32), height / (rowCount * 1.98 + 1.15));
  useLayoutEffect(() => {
    camera.zoom = fit;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, fit, invalidate]);
  useFrame(() => camera.updateMatrixWorld(), -0.5);
  return <OrbitControls enableDamping={false} enablePan={false} minZoom={fit * 0.85} maxZoom={fit * 1.06}
    minAzimuthAngle={-0.25} maxAzimuthAngle={0.35} minPolarAngle={1.14} maxPolarAngle={1.47}/>;
}

function MovingCell({ at, origin, surface, text, active }: { at: Point; origin?: Point; surface: number; text: string; active: boolean }) {
  const travel = useSceneTravel(at, { from: origin, route: origin ? 'transfer' : 'row', duration: 445 });
  return <group {...travel}>
    <FootShadow at={[0.07, -0.325, 0]} width={1.65} depth={0.99} surface={surface}/>
    <SceneBlock size={[1.43, 0.65, 0.80]} finish={active ? 'active' : 'frame'} highlight={active}/>
    <SceneLabel at={[0, 0, 0.43]} size={text.length > 6 ? 0.21 : text.length > 4 ? 0.27 : 0.36} maxWidth={1.33}
      tone={active ? 'arrow' : 'ink'}>{text}</SceneLabel>
  </group>;
}

function IndexedPlatforms({ rows }: { rows: Row[] }) {
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => { invalidate(); }, [rows, invalidate]);

  return <>{rows.map((row, rowIndex) => {
    const y = rowY(rowIndex, rows.length);
    const width = Math.max(1, row.cells.length) * spacing + 0.12;
    return <group key={rowIndex}>
      <Platform at={[0, y, 0]} width={width} depth={depth}/>
      {row.label && <SceneLabel at={[0, y + 1.13, 0.30]} tone="muted">{row.label}</SceneLabel>}
      {!row.cells.length && <SceneLabel at={[0, y + 0.35, 0.43]} tone="muted">Empty</SceneLabel>}
      {row.cells.map((cell, index) => {
        const x = slotX(index, row.cells.length);
        const active = row.active?.includes(index) ?? false;
        return <group key={index}>
          <SceneLabel at={[x, y - 0.21, depth / 2 + 0.025]} size={0.31} tone={active ? 'arrow' : 'ink'}>
            {index + (row.offset ?? 0)}
          </SceneLabel>
          {!cell && row.emptySlot && <SceneLabel at={[x, y + 0.28, 0.43]} tone="muted">{row.emptySlot}</SceneLabel>}
        </group>;
      })}
      {row.cells.map((cell, index) => cell && <MovingCell key={cell.id}
        at={[slotX(index, row.cells.length), y + 0.33, 0]} surface={y}
        origin={cell.copyFrom === undefined
          ? undefined
          : [slotX(cell.copyFrom, rows[0].cells.length), rowY(0, rows.length) + 1.03, 0]}
        active={row.active?.includes(index) ?? false} text={cell.text}/>)}
    </group>;
  })}</>;
}

export default function IndexedSequenceScene({ dark, rows, columns, rowCount }: {
  dark: boolean; rows: Row[]; columns: number; rowCount: number;
}) {
  return <div className="scene-canvas lecture-scene">
    <Canvas frameloop="demand" orthographic camera={{ near: 0.5, far: 65, position: [2.8, 5.0, 14] }}
      gl={{ antialias: true }} dpr={sceneDpr} fallback={<p className="scene-fallback">Use the step summary below to follow the walkthrough.</p>}>
      <SequenceCamera columns={columns} rowCount={rowCount}/>
      <SceneDesign dark={dark}><IndexedPlatforms rows={rows}/></SceneDesign>
    </Canvas>
  </div>;
}
