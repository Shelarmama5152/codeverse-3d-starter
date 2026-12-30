import { useLayoutEffect } from 'react';
import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { OrthographicCamera } from 'three';
import type { CoreTopic, Walk } from '../features/core-java/model';
import { FootShadow, Platform, SceneBlock, SceneDesign, SceneLabel, ScenePath, sceneDpr, type Point } from './SceneDesign';
import { useSceneTravel } from './useSceneTravel';

type Props = { topic: CoreTopic; walk: Walk; index: number; jump: (index: number) => void };

function Camera() {
  const camera = useThree(state => state.camera) as OrthographicCamera;
  const { width, height } = useThree(state => state.size);
  const invalidate = useThree(state => state.invalidate);
  const zoom = Math.min(width / 11.8, height / 5.6);
  useLayoutEffect(() => {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, invalidate, zoom]);
  useFrame(() => camera.updateMatrixWorld(), -0.5);
  return <OrbitControls enableDamping={false} enablePan={false} enableZoom={false}
    minAzimuthAngle={-0.19} maxAzimuthAngle={0.28} minPolarAngle={1.12} maxPolarAngle={1.38}/>;
}

function Signal({ to, packet }: { to: Point; packet?: string }) {
  const travel = useSceneTravel(to, { duration: 460 });
  return <group {...travel}>
    <SceneBlock size={packet ? [2.36, 0.56, 0.37] : [0.29, 0.23, 0.25]} finish="base" highlight striped/>
    {packet && <SceneLabel at={[0,0,0.21]} size={0.26}>{packet.length > 10 ? packet.slice(0,9) + '…' : packet}</SceneLabel>}
  </group>;
}

function Arrow({ start, end, active }: { start: Point; end: Point; active: boolean }) {
  const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
  const wing = (turn: number): Point => [end[0] - 0.19 * Math.cos(angle + turn), end[1] - 0.19 * Math.sin(angle + turn), end[2]];
  return <ScenePath points={[start,end,wing(0.54),end,wing(-0.54)]} width={active ? 2.7 : 1.7} tone={active ? 'violet' : 'arrow'}/>;
}

function Tile({ at, label, value, active, width, select, height = 1.18 }: {
  at: Point; label: string; value?: string; active: boolean; width: number; select: () => void; height?: number;
}) {
  const motion = useSceneTravel([at[0], at[1] + (active ? 0.13 : 0), at[2]]);
  const detail = value && value.length > 12 ? value.slice(0, 11) + '…' : value;
  return <group {...motion} onClick={event => {
    if (event.delta < 5) { event.stopPropagation(); select(); }
  }}>
    <FootShadow at={[0.06, -height / 2, 0]} width={width + 0.25} depth={1.29} surface={at[1] - height / 2}/>
    <SceneBlock size={[width, height, 1.04]} finish={active ? 'active' : 'frame'} highlight={active} striped/>
    <SceneLabel at={[0, detail ? 0.21 : 0, 0.55]} tone={active ? 'arrow' : 'ink'} size={label.length > 9 ? 0.27 : 0.33}>{label}</SceneLabel>
    {detail && <SceneLabel at={[0, -0.24, 0.55]} size={detail.length > 7 ? 0.25 : 0.31}>{detail}</SceneLabel>}
  </group>;
}

function Runtime({ walk, index, jump }: Props) {
  const step = walk.steps[index];
  const y = (i: number) => -1.21 + i * 1.08;
  return <>
    <Platform at={[-1.56, -1.76, 0]} width={6.4} depth={3.6}/>
    <FootShadow at={[-1.42, -2.15, 0]} width={7} depth={4.15}/>
    {walk.labels.map((label, i) => {
      const active = step.focus === i;
      const width = 5.86 - i * 1.25;
      const depth = 3.1 - i * 0.62;
      return <group key={label} position={[-1.56, y(i), 0]} onClick={event => { if (event.delta < 5) { event.stopPropagation(); jump(i); } }}>
        <FootShadow at={[0, -0.53, 0]} width={width + 0.4} depth={depth + 0.42}/>
        <SceneBlock size={[width,1.04,depth]} finish={active ? 'active' : 'frame'} highlight={active} striped/>
        <SceneLabel at={[0,0,depth / 2 + 0.03]} size={0.37} tone={active ? 'arrow' : 'ink'}>{label + ' · ' + step.values[i]}</SceneLabel>
      </group>;
    })}
    {['Demo.java','Demo.class','Output'].map((label, i) => <group key={label}>
      <Tile at={[3.58, y(i) + 0.12, 0]} label={label} width={2.55} height={0.67} active={index === i} select={() => jump(i)}/>
      <Arrow start={[1.62 - i * 0.6, y(i), 0.35]} end={[2.18, y(i), 0.35]} active={index === i}/>
    </group>)}
    <Signal to={[1.86, y(index), 0.35]}/>
  </>;
}

function Station({ x, server, active }: { x: number; server: boolean; active: boolean }) {
  return <group position={[x, 0, 0]}>
    <Platform at={[0,-1.23,0]} width={2.8} depth={1.82}/>
    <FootShadow at={[0,-1.6,0]} width={3.25} depth={2.4}/>
    {server ? [0,1,2].map(i => <group key={i} position={[0, -0.91 + i * 0.7, 0]}>
      <SceneBlock size={[2.25,0.61,1.32]} finish={active ? 'active' : 'frame'} highlight={active} striped/>
      <SceneBlock at={[-0.72,0,0.68]} size={[0.16,0.16,0.09]} finish="base" highlight/>
      <ScenePath points={[[-0.34,0,0.68],[0.84,0,0.68]]} width={2.6}/>
    </group>) : <>
      <SceneBlock at={[0,-1.14,0]} size={[1.64,0.16,1]} finish="lower"/>
      <SceneBlock at={[0,-0.84,0]} size={[0.42,0.66,0.36]}/>
      <SceneBlock size={[2.55,1.58,0.42]} finish={active ? 'active' : 'frame'} highlight={active} striped/>
      <SceneBlock at={[0,0,0.23]} size={[2.26,1.29,0.09]} finish="cream"/>
      <SceneLabel at={[0,0,0.3]} size={0.39} tone="arrow">{'</>'}</SceneLabel>
    </>}
  </group>;
}

function Diagram(props: Props) {
  const { topic, walk, index, jump } = props;
  const { diagram, slug } = topic;
  const { labels, steps } = walk;
  const { focus, values } = steps[index];
  const invalidate = useThree(state => state.invalidate);
  useLayoutEffect(() => { invalidate(); }, [walk, index, invalidate]);
  const select = (i: number) => {
    const next = steps.findIndex((step, j) => step.focus === i && j > index);
    const first = steps.findIndex(step => step.focus === i);
    if (first >= 0) jump(next >= 0 ? next : first);
  };
  if (diagram === 'runtime') return <Runtime {...props}/>;
  const count = labels.length;
  const spacing = 10.6 / count;
  const x = (i: number) => (i - (count - 1) / 2) * spacing;
  const width = spacing - 0.92;

  if (diagram === 'tree' || diagram === 'branch') {
    const chain = slug === 'interfaces' || (slug === 'inheritance' && labels[2] === 'Puppy');
    const locations: Point[] = labels.map((_, i) => chain ? [(i - 1) * 3.55, 1.42 - i * 1.47, 0] :
      i === 0 ? [0,1.36,0] : [(i - count / 2) * 3.48,-1.1,0]);
    return <>
      {locations.map((p,i) => {
        const parent = locations[chain ? i - 1 : 0];
        const reverse = diagram === 'tree' && slug !== 'objects';
        const connected = slug !== 'gc' || values[i] === 'Linked';
        const root: Point = parent ? [parent[0], parent[1] - 0.98, 0.88] : p;
        const child: Point = [p[0],p[1] + 0.84,0.88];
        if (chain && parent) {
          root[0] += 1.56;
          root[1] += 0.73;
          child[0] -= 1.56;
          child[1] -= 0.48;
        }
        return <group key={i}>
          {i > 0 && connected && <Arrow start={reverse ? child : root} end={reverse ? root : child} active={focus === i}/>}
          <Tile at={p} label={labels[i]} value={values[i]} width={2.66} active={focus === i} select={() => select(i)}/>
          <Platform at={[p[0],p[1]-0.6,0]} width={2.9}/>
        </group>;
      })}
      <Signal to={[locations[focus][0] + 1.12, locations[focus][1] + 0.93, 0]}/>
    </>;
  }
  if (diagram === 'threads') {
    const shared = count === 3;
    const workerY = (i: number) => 1.06 - i * 2.09;
    return <>
      {[0,1].map(i => <group key={i}>
        <Platform at={[-1.65,workerY(i)-0.63,0]} width={6.45}/>
        <Tile at={[-3.1,workerY(i),0]} width={3.05} label={labels[i]} value={values[i]} active={focus === i} select={() => select(i)}/>
        <Arrow start={[-1.33,workerY(i),0]} end={[1.4,workerY(i),0]} active={focus === i}/>
        <Signal to={[values[i] === 'Blocked' ? -0.95 : focus === i ? 1.13 : -0.52,workerY(i),0]}/>
      </group>)}
      {shared && <>
        <Platform at={[3.45,-0.66,0]} width={3.03}/>
        <Tile at={[3.45,0,0]} width={2.7} label={labels[2]} value={values[2]} active={focus === 2} select={() => select(2)}/>
        {labels[2] === 'Counter' && <SceneLabel at={[3.45,1.3,0]} tone="arrow">{values[0] === 'Owns lock' ? 'Locked by A' : values[1] === 'Exits' ? 'B releases' : 'Monitor'}</SceneLabel>}
      </>}
    </>;
  }

  const stations = (diagram === 'network' || diagram === 'database') && count === 3;
  const message = topic.fields?.some(field => field.key === 'message') ? walk.output : undefined;
  const tcp = labels[1] === 'TCP';
  const sending = message && index >= (tcp ? 5 : 1);
  const packet = sending ? message : tcp && index >= 1 && index <= 3 ? values[1] : undefined;
  const returning = tcp && index === 2 || diagram === 'database' && index === steps.length - 1;
  const target = tcp && index <= 3 ? (index % 2 === 0 ? 0 : 2) : focus;
  return <>
    {!stations && <>
      <FootShadow at={[0,-1.19,0]} width={10.9} depth={2.6}/>
      <Platform at={[0,-0.78,0]} width={10.46} depth={1.95}/>
    </>}
    {labels.map((label,i) => <group key={i}>
      {stations && i !== 1 ? <group onClick={event => { if (event.delta < 5) select(i); }}>
        <Station x={x(i)} server={i === 2} active={focus === i}/>
        <SceneLabel at={[x(i),1.46,0]} size={0.34} tone={focus === i ? 'arrow' : 'ink'}>{label}</SceneLabel>
        {values[i] && <SceneLabel at={[x(i),-1.98,0.55]}>{values[i].slice(0,13)}</SceneLabel>}
      </group> : <>
        <Tile at={[x(i), -0.16, 0]} width={width} label={label} value={values[i]} active={focus === i} select={() => select(i)}/>
        {diagram === 'packages' && <SceneBlock at={[x(i)-0.55,0.56,-0.3]} size={[1.1,0.38,0.18]} finish="lower"/>}
      </>}
      {i > 0 && diagram !== 'memory' && <Arrow
        start={[returning ? x(i)-width/2-0.05 : x(i-1)+width/2+0.05,-0.1,0.61]}
        end={[returning ? x(i-1)+width/2+0.05 : x(i)-width/2-0.05,-0.1,0.61]} active={i === focus}/>}
    </group>)}
    <Signal to={[x(target),message ? 2.22 : 1.05,0.34]} packet={packet}/>
  </>;
}

export default function CoreJavaScene({ dark, ...props }: Props & { dark: boolean }) {
  return <div className="scene-canvas lecture-scene core-scene">
    <Canvas orthographic frameloop="demand" dpr={sceneDpr} gl={{ antialias: true }}
      camera={{ position: [2.3,5.1,14], near: 0.5, far: 65 }}
      fallback={<p>{props.walk.steps[props.index].note}</p>}>
      <Camera/>
      <SceneDesign dark={dark}><Diagram key={props.topic.id} {...props}/></SceneDesign>
    </Canvas>
  </div>;
}
