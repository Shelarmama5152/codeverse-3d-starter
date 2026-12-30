import { useLayoutEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Vector3, type Group } from 'three';
import { useSceneMotion, type Point } from './SceneDesign';

type Travel = { from?: Point; route?: 'row' | 'transfer'; duration?: number };

export function useSceneTravel(to: Point, { from, route, duration = 425 }: Travel = {}) {
  const ref = useRef<Group>(null);
  const [initial] = useState(() => from ?? to);
  const [motion] = useState(() => ({
    start: new Vector3(...initial), end: new Vector3(...initial), time: 0, lane: 0,
  }));
  const { preference } = useSceneMotion();
  const invalidate = useThree((state) => state.invalidate);
  const [x, y, z] = to;

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    motion.end.set(x, y, z);
    if (preference.matches) {
      node.position.copy(motion.end);
      invalidate();
      return;
    }
    motion.start.copy(node.position);
    motion.time = performance.now();
    const dx = x - motion.start.x;
    motion.lane = route === 'transfer' ? 1.02 : route === 'row' && Math.abs(dx) > 0.08 ? Math.sign(dx) * 1.04 : 0;
    invalidate();
  }, [duration, invalidate, motion, preference, route, x, y, z]);

  useFrame(() => {
    const node = ref.current;
    if (!node || node.position.equals(motion.end)) return;
    const t = (performance.now() - motion.time) / duration;
    if (preference.matches || t >= 1) {
      node.position.copy(motion.end);
      return;
    }
    const progress = MathUtils.smootherstep(t, motion.lane ? 0.21 : 0, motion.lane ? 0.79 : 1);
    node.position.lerpVectors(motion.start, motion.end, progress);
    if (motion.lane) {
      // Clear the row before moving across occupied slots, then lower into the destination.
      const clearance = MathUtils.smootherstep(t, 0, 0.23) * (1 - MathUtils.smootherstep(t, 0.77, 1));
      const edge = motion.lane > 0 ? Math.max(motion.start.z, motion.end.z) : Math.min(motion.start.z, motion.end.z);
      node.position.z = MathUtils.lerp(node.position.z, edge + motion.lane, clearance);
      node.position.y += 0.22 * clearance;
    }
    invalidate();
  }, -1);

  return { ref, position: initial };
}
