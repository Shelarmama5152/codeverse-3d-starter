import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Vector3, type Group, type OrthographicCamera } from 'three';
import type { ListFrame } from '../features/linked-list/trace';
import { FootShadow, Platform, SceneBlock, SceneDesign, SceneLabel, sceneDpr, useSceneMotion } from './SceneDesign';
import { useSceneTravel } from './useSceneTravel';

const gap = 2.42;
const base = -0.66;
const halfWidth = 0.76;
const face = 0.46;
type Node = ListFrame['nodes'][number];
type BoardProps = {
  frame: ListFrame; doubly: boolean; slots: number; selected?: number; choose: (id: number) => void;
};
type Anchors = Map<number, Group>;

function Block({ node, x, active, anchors, choose }: {
  node: Node; x: number; active: boolean; anchors: Anchors; choose: (id: number) => void;
}) {
  const travel = useSceneTravel([x, base + 0.48, 0], { from: [x, base + 1.58, 0], route: 'row' });
  const text = String(node.value);
  useLayoutEffect(() => {
    anchors.set(node.id, travel.ref.current!);
    return () => { anchors.delete(node.id); };
  }, [anchors, node.id, travel.ref]);
  return <group {...travel} onClick={event => {
    if (event.delta < 5) { event.stopPropagation(); choose(node.id); }
  }}>
    <FootShadow at={[0.06, -0.48, 0]} width={1.78} depth={1.13} surface={base}/>
    <SceneBlock size={[2 * halfWidth, 0.95, 0.88]} finish={active ? 'active' : 'frame'} highlight={active} striped/>
    <SceneLabel at={[0, 0, face]} size={text.length > 5 ? 0.23 : text.length > 3 ? 0.31 : 0.44}
      tone={active ? 'arrow' : 'ink'}>{text}</SceneLabel>
  </group>;
}

// Project the face centers after movement and camera updates. Arrows stay sharp at every zoom.
function Board({ frame, doubly, slots, selected, choose, overlay }: BoardProps & { overlay: RefObject<SVGSVGElement> }) {
  const [anchors] = useState<Anchors>(() => new Map());
  const [point] = useState(() => new Vector3());
  const { preference } = useSceneMotion();
  const markerPositions = useRef(new Map<string, { id: number; x: number; y: number }>());
  const camera = useThree(state => state.camera) as OrthographicCamera;
  const { width, height } = useThree(state => state.size);
  const invalidate = useThree(state => state.invalidate);
  const fit = Math.min((width - 80) / (slots * gap + 0.4), (height - 84) / 3.7);
  useLayoutEffect(() => {
    camera.zoom = fit;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, fit, invalidate]);
  useLayoutEffect(() => { invalidate(); }, [frame, selected, invalidate]);

  useFrame(() => {
    if (!overlay.current) return;
    camera.updateMatrixWorld();
    const centers = new Map<number, { x: number; y: number }>();
    for (const [id, group] of anchors) {
      point.copy(group.position);
      point.z += face;
      point.project(camera);
      centers.set(id, { x: (1 + point.x) * width / 2, y: (1 - point.y) * height / 2 });
    }
    const zoom = camera.zoom;
    const edge = halfWidth * zoom;
    for (const [index, node] of frame.nodes.entries()) {
      const layer = overlay.current.children[index];
      const center = centers.get(node.id);
      // React DOM can commit the new overlay a frame before the WebGL tree.
      if (!layer || !center || layer.getAttribute('data-node') !== String(node.id)) continue;
      const { x, y } = center;
      layer.setAttribute('transform', `translate(${x} ${y})`);
      const label = layer.querySelector('.list-markers');
      if (!label) continue;
      const top = Math.min(y - 16, zoom * 0.86 + 29 + (label.childElementCount - 1) * 14);
      label.setAttribute('transform', `translate(0 ${-top})`);
      Array.from(label.children).forEach((marker, i) => {
        const title = marker.textContent!;
        const last = markerPositions.current.get(title);
        const markerY = y - top + i * 14;
        if (last && last.id !== node.id && !preference.matches) {
          marker.animate([
            { transform: `translate(${last.x - x}px, ${last.y - markerY}px)` },
            { transform: 'translate(0, 0)' },
          ], { duration: 290, easing: 'ease-in-out' });
        }
        markerPositions.current.set(title, { id: node.id, x, y: markerY });
      });
      layer.querySelector('.list-group')?.setAttribute('y', String(zoom * 0.95 + 43));
      for (const side of doubly ? ['next', 'prev'] as const : ['next'] as const) {
        const path = layer.querySelector('.list-' + side);
        if (!path) continue;
        const next = side === 'next';
        const direction = next ? 1 : -1;
        const offset = doubly ? -direction * zoom * 0.19 : 0;
        const neighbor = centers.get(node[side] ?? -1);
        let route: string;
        if (!neighbor) {
          const outside = next ? index === frame.nodes.length - 1 : index === 0;
          const end = direction * (edge + (outside ? 20 : 9));
          const empty = layer.querySelector('.null-' + side);
          if (!empty) continue;
          const ty = outside ? offset : offset - direction * (zoom * 0.77 + 13);
          const tx = outside ? end + direction * 18 : direction * (edge + zoom * 0.44);
          empty.setAttribute('x', String(tx));
          empty.setAttribute('y', String(ty + 4));
          route = outside ? `M${direction * edge} ${offset} H${end}`
            : `M${direction * edge} ${offset} H${tx} V${ty + direction * 10}`;
        } else {
          const dx = neighbor.x - x;
          const dy = neighbor.y - y;
          const sign = Math.sign(dx) || 1;
          const opposite = Math.sign(dx) !== direction && frame.nodes.some(other =>
            other.id === node[side] && other[side] === node.id);
          const long = opposite || Math.abs(dx) > gap * zoom * 1.35 || node[side] === node.id;
          if (long) {
            const bend = -direction * (zoom * 0.84 + 8 + Math.abs(dx) * 0.024);
            const start = sign * edge * 0.5;
            const end = dx - start;
            const lift = -direction * zoom * (next ? 0.67 : 0.53);
            route = `M${start} ${lift} V${bend} L${end} ${dy + bend} V${dy + lift}`;
          } else {
            route = `M${sign * edge} ${offset} L${dx - sign * edge} ${dy + offset}`;
          }
        }
        path.setAttribute('d', route);
      }
    }
  });

  const width3d = Math.max(1, frame.nodes.length) * gap - 0.18;
  const focus = Object.entries(frame.markers).filter(([key]) => key !== 'HEAD' && key !== 'TAIL').map(([, id]) => id);
  return <>
    <OrbitControls enableDamping={false} enablePan={false} enableZoom={false}
      minAzimuthAngle={-0.16} maxAzimuthAngle={0.22} minPolarAngle={1.19} maxPolarAngle={1.41}/>
    <FootShadow at={[0.15, base - 0.4, 0]} width={width3d + 0.65} depth={2.15}/>
    <Platform at={[0, base, 0]} width={width3d} depth={1.52}/>
    {!frame.nodes.length && <SceneLabel at={[0, base + 0.56, face]} size={0.32}>null</SceneLabel>}
    {frame.nodes.map((node, index) => <Block key={node.id} node={node} anchors={anchors} choose={choose}
      active={focus.includes(node.id) || node.id === selected} x={(index - (frame.nodes.length - 1) / 2) * gap}/>)}
  </>;
}

export default function LinkedListScene({ dark, revision, ...props }: BoardProps & { dark: boolean; revision: number }) {
  const overlay = useRef<SVGSVGElement>(null);
  const { frame, doubly, slots } = props;
  const labels = Object.entries(frame.markers);
  const digits = Math.max(...frame.nodes.map(n => String(n.value).length), 1);
  const minWidth = 84 + slots * Math.max(64, 13 * digits);
  const scroll = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const viewport = scroll.current;
    if (!viewport || viewport.scrollWidth <= viewport.clientWidth) return;
    const target = props.selected ?? -1;
    const focus = target >= 0 ? target : frame.markers.CURRENT ?? frame.markers.NEW ?? frame.markers.SLOW;
    const index = frame.nodes.findIndex(node => node.id === focus);
    if (index < 0) return;
    const spacing = (viewport.scrollWidth - 80) / (slots + 0.16);
    const middle = viewport.scrollWidth / 2 + (index - (frame.nodes.length - 1) / 2) * spacing;
    if (middle < viewport.scrollLeft + spacing / 2 || middle > viewport.scrollLeft + viewport.clientWidth - spacing / 2)
      viewport.scrollLeft = middle - viewport.clientWidth / 2;
  }, [frame, props.selected, slots]);
  return <div className="list-scroll" ref={scroll} tabIndex={0} aria-label="Linked nodes">
    <div className="scene-canvas lecture-scene list-scene" style={{ minWidth }}>
      <Canvas orthographic frameloop="demand" dpr={sceneDpr} gl={{ antialias: true }}
        camera={{ position: [2, 4.8, 14], near: 0.5, far: 65 }}>
        <SceneDesign dark={dark}>
          <Board key={revision} {...props} overlay={overlay}/>
        </SceneDesign>
      </Canvas>
      <svg ref={overlay} className="list-links" aria-hidden="true">
        {frame.nodes.map(node => <g key={node.id} data-node={node.id}>
          <path key={'next-' + node.next} className="list-next" markerEnd="url(#next-tip)" pathLength="1"/>
          {doubly && <path key={'prev-' + node.prev} className="list-prev" markerEnd="url(#prev-tip)" pathLength="1"/>}
          {node.next === undefined && <text className="null-next">null</text>}
          {doubly && node.prev === undefined && <text className="null-prev">null</text>}
          <g className="list-markers">
            {labels.filter(([, id]) => id === node.id).map(([title], i) =>
              <text key={title} y={i * 14}>{title}</text>)}
          </g>
          {node.group && <text className="list-group">{node.group}</text>}
        </g>)}
        <defs>
          {['next', 'prev'].map(side => <marker key={side} id={side + '-tip'} markerWidth="7" markerHeight="8"
            refX="6" refY="4" markerUnits="userSpaceOnUse" orient="auto">
            <path className={side + '-tip'} d="M0 0 L7 4 L0 8 Z"/>
          </marker>)}
        </defs>
      </svg>
    </div>
  </div>;
}
