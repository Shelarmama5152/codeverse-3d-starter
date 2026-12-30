import { useLayoutEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import type { ApplicationStep } from '../features/stack/applications/trace';
import { FootShadow, Platform, SceneDesign, SceneLabel, sceneDpr } from './SceneDesign';
import { StackBlock, StackCamera, StackSlot, TopPointer, stackBase, stackSlotY } from './StackScene';

const visibleLevels = 5;

function blockText(value: string) {
  if (!value) return '""';
  const units = [...value.replace(/\s/g, '␠')];
  return units.length > 11 ? `${units.slice(0, 10).join('')}…` : units.join('');
}

function ApplicationStacks({ step }: { step: ApplicationStep }) {
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => { invalidate(); }, [step, invalidate]);
  const dual = step.stacks.length === 2;

  return <>{step.stacks.map(({ label, slots, top, access }, column) => {
    const focus = access?.index ?? top;
    const start = Math.max(0, Math.min(slots.length - visibleLevels, focus + 2 - visibleLevels));
    const visible = slots.slice(start, start + visibleLevels);
    const blocks = visible.flatMap((value, level) => value === null ? [] : [{ index: start + level, value, y: stackSlotY(level) }]);
    if (access?.kind === 'pop') {
      blocks.push({ index: access.index, value: access.value, y: stackSlotY(access.index - start) + 0.94 });
    }
    const moving = access?.kind === 'push' || access?.kind === 'pop';
    const x = dual ? (column ? 2.13 : -2.13) : 0;

    return <group key={label} position={[x, 0, 0]}>
      <FootShadow at={[0.23, -2.62, 0]} width={3.85} depth={2.85}/>
      <Platform at={[0, stackBase, 0]} width={dual ? 2.65 : 3.35} depth={1.90}/>
      <SceneLabel at={[0, stackBase - 0.22, 1.02]} size={0.26}>{label}</SceneLabel>
      {blocks.map(({ index, value, y }) => <StackBlock key={index} value={blockText(value)} y={y}
        surface={index === start ? stackBase : stackSlotY(index - start) - 0.41}
        active={index === focus} fromY={access?.kind === 'push' && index === focus ? y + 0.94 : undefined}/>)}
      {visible.map((value, level) => {
        const index = start + level;
        // The moving block passes through this slot and the one directly above it.
        const overlapsBlock = moving && index >= focus && index <= focus + 1;
        return <StackSlot key={index} index={index} level={level}
          available={value === null} active={access?.index === index} showFreeLabel={!overlapsBlock}/>;
      })}
      <TopPointer index={top} level={top - start} compact={dual}/>
    </group>;
  })}</>;
}

export default function StackApplicationScene({ dark, step, revision }: {
  dark: boolean; step: ApplicationStep; revision: number;
}) {
  return <div className="scene-canvas lecture-scene stack-scene">
    <Canvas frameloop="demand" orthographic camera={{ near: 0.5, far: 65, position: [3.8, 5, 14] }}
      gl={{ antialias: true }} dpr={sceneDpr} fallback={<p className="scene-fallback">Use the array slots and step explanation below.</p>}>
      <StackCamera wide={step.stacks.length === 2}/>
      <SceneDesign dark={dark}><ApplicationStacks key={revision} step={step}/></SceneDesign>
    </Canvas>
  </div>;
}
