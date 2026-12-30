import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { CheckCircle2, Home, SlidersHorizontal } from 'lucide-react';
import type { CourseTopicId } from '../features/courseProgress';
import { fields, limit, type ListGroup, type ListTopicId, type Method } from '../features/linked-list/topics';
import { buildList } from '../features/linked-list/trace';
import { readInteger } from '../features/simulation/arrayOperations';
import LinkedListScene from '../scenes/LinkedListScene';
import LessonTabs from './LessonTabs';
import { SampleCard } from './LectureView';
import { WalkthroughControls } from './SimulationControls';
import TopicGuideCard from './TopicGuideCard';

type Props = {
  section: ListGroup; activeId: string; dark: boolean; completed: CourseTopicId[];
  onComplete: (id: ListTopicId) => void; onTopicChange: (id: ListTopicId) => void;
};

function example(method: Method) {
  if (method === 'BinaryToDecimal') return [1, 0, 1, 1];
  if (method === 'RemoveDuplicates') return [10, 20, 10, 30, 20];
  if (method === 'partitionList') return [40, 10, 30, 20];
  return [10, 20, 30, 40];
}

function defaults(method: Method, length: number) {
  const index = Math.min(1, Math.max(0, length - 1));
  const values: Record<string, number> = {
    Index: index, Value: 25, Pivot: 30, Start: length > 2 ? 1 : 0, End: Math.max(0, length - 1),
    k: length > 1 ? 2 : 1, 'Loop target': -1,
  };
  return fields(method).map(field => String(values[field]));
}

function prepare(section: ListGroup, method: Method, values: number[], revision: number,
  input = defaults(method, values.length), playing = false) {
  const args = input.map(Number);
  const demo = buildList(section.id, method, values, args);
  return { method, values, input, demo, revision, step: 0, playing: playing && !demo.message, selected: -1 };
}

function validate(method: Method, input: string[], length: number) {
  const args = input.map(readInteger);
  if (args.includes(null)) return 'Enter a whole Java int for every argument.';
  const [first, second] = args as number[];
  if (method === 'hasloop' && (first < -1 || first >= length)) return 'Choose a node in the current list or select No cycle.';
  if (method === 'insert' && (first < 0 || first > length)) return `Insert at an index from 0 to ${length}.`;
  if (!length) return '';
  if (['remove', 'get', 'set'].includes(method) && (first < 0 || first >= length)) return `Choose an index from 0 to ${length - 1}.`;
  if (method === 'FindKNodeFromEnd' && (first < 1 || first > length)) return `Choose k from 1 to ${length}.`;
  if (method === 'reverseBetween' && (first < 0 || second >= length || first > second)) return `Use 0 ≤ start ≤ end ≤ ${length - 1}.`;
  return '';
}

export default function LinkedListView({ section, activeId, dark, completed, onComplete, onTopicChange }: Props) {
  const topic = section.topics.find(item => item.id === activeId) ?? section.topics[0];
  const { method } = topic;
  const [live, setLive] = useState<number[] | null>(null);
  const [run, setRun] = useState(() => prepare(section, method, example(method), 0));
  const [draft, setDraft] = useState(run.values.join(', '));
  const [speed, setSpeed] = useState(1);
  const [error, setError] = useState('');
  const { demo, step, revision, input, selected } = run;
  const frame = demo.frames[step];
  const last = demo.frames.length - 1;
  const done = completed.includes(topic.id);
  const labels = fields(method);
  const pending = draft !== (live ?? run.values).join(', ');
  const blocked = error || demo.message || pending;
  if (method !== run.method) {
    const values = live ?? example(method);
    setRun(prepare(section, method, values, revision + 1));
    setDraft(values.join(', '));
    setError('');
  }

  useLayoutEffect(() => {
    const tab = document.getElementById('tab-' + topic.id);
    if (!tab?.parentElement) return;
    const strip = tab.parentElement;
    const reveal = () => {
      if (strip.scrollWidth > strip.clientWidth) strip.scrollLeft = tab.offsetLeft - strip.offsetLeft - 12;
    };
    reveal();
    window.addEventListener('resize', reveal);
    return () => window.removeEventListener('resize', reveal);
  }, [topic.id]);

  useEffect(() => {
    if (method !== run.method || step !== last || demo.message) return;
    if (!done) onComplete(topic.id);
    if (demo.live.some((value, i) => value !== run.values[i]) || demo.live.length !== run.values.length) {
      setLive(demo.live);
      setDraft(demo.live.join(', '));
    }
  }, [demo, done, last, method, onComplete, run.method, run.values, step, topic.id]);

  const play = useCallback((playing: boolean) => {
    setRun(current => ({ ...current, playing: playing && !blocked }));
  }, [blocked]);
  const next = useCallback(() => {
    if (!blocked) setRun(current => ({ ...current, step: Math.min(last, current.step + 1) }));
  }, [last, blocked, revision]);
  function seek(index: number) {
    setRun(current => ({ ...current, step: index, playing: false }));
  }
  function parseList(text: string) {
    const parts = text.trim() ? text.split(',').map(readInteger) : [];
    if (parts.length > limit || parts.includes(null)) {
      setError(`Enter up to ${limit} comma-separated Java integers, or leave the list blank.`);
      play(false);
      return;
    }
    const values = parts as number[];
    if (method === 'BinaryToDecimal' && values.some(bit => bit !== 0 && bit !== 1)) {
      setError('Use only 0 and 1 for binary digits.');
      play(false);
      return;
    }
    return values;
  }
  function build(text: string) {
    const values = parseList(text);
    if (!values) return;
    setError('');
    setLive(values);
    setDraft(values.join(', '));
    setRun(prepare(section, method, values, revision + 1));
  }
  function configure(args: string[], start = false, index = -1) {
    const values = pending ? parseList(draft) : live ?? run.values;
    if (!values) return;
    const problem = validate(method, args, values.length);
    setError(problem);
    if (problem) {
      setRun({ ...run, input: args, playing: false });
      return;
    }
    if (pending) {
      setLive(values);
      setDraft(values.join(', '));
    }
    setRun({ ...prepare(section, method, values, revision + 1, args, start), selected: index });
  }
  function choose(id: number) {
    const index = frame.nodes.findIndex(node => node.id === id);
    if (index < 0) return;
    const editable = !pending && (step === 0 || step === last);
    if (editable && labels.length && labels[0] !== 'Value') {
      const args = [...input];
      if (method === 'partitionList') args[0] = String(frame.nodes[index].value);
      else if (method === 'FindKNodeFromEnd') args[0] = String(frame.nodes.length - index);
      else {
        args[0] = String(index);
        if (method === 'reverseBetween' && Number(args[1]) < index) args[1] = String(index);
      }
      configure(args, false, index);
    } else setRun({ ...run, selected: selected === id ? -1 : id, playing: false });
  }
  const selectedNode = frame.nodes.find(node => node.id === selected);
  const describe = (id?: number) => {
    const index = frame.nodes.findIndex(node => node.id === id);
    return index < 0 ? 'null' : `[${index}] ${frame.nodes[index].value}`;
  };
  const doubly = section.id === 'doubly';
  const slots = Math.max(3, ...demo.frames.map(item => item.nodes.length));
  return <main className="main-area" id="lesson" tabIndex={-1}>
    <header className="lesson-intro">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <a href="#learn" aria-label="Learn"><Home size={14}/></a><span>/</span>
        <a href="#linked-list">Linked List</a><span>/</span>{section.title}
      </nav>
      <h1>{section.title}</h1>
      <p>{section.intro}</p>
      <div className="list-tabs">
        <LessonTabs title={section.title} tabs={section.topics} active={topic.id}
          onSelect={id => onTopicChange(id as ListTopicId)}/>
      </div>
    </header>
    {section.topics.filter(item => item !== topic).map(({ id }) =>
      <div key={id} id={'panel-' + id} role="tabpanel" aria-labelledby={'tab-' + id} hidden/>)}
    <div className="lesson-layout" id={'panel-' + topic.id} role="tabpanel" aria-labelledby={'tab-' + topic.id}>
      <div className="lesson-stage">
        <figure className="diagram" aria-label={topic.title + ' 3D visualization'}>
          <LinkedListScene dark={dark} frame={frame} revision={revision} slots={slots} doubly={doubly} selected={selected} choose={choose}/>
          <figcaption className="chart-caption">
            <div className="stack-stats">
              <span><strong>Length</strong> {frame.length}</span>
              {Object.entries(frame.markers).map(([key, id]) => <span key={key}><strong>{key}</strong> {describe(id)}</span>)}
            </div>
            {frame.nodes.length > 0 && <ol className="application-slot-list list-node-options" aria-label="Select a node">
              {frame.nodes.map((node, index) => <li key={node.id}>
                <button type="button" onClick={() => choose(node.id)} aria-pressed={selected === node.id}>[{index}] {node.value}</button>
              </li>)}
            </ol>}
            {selectedNode && <div className="stack-stats">
              <span>Selected {describe(selected)}</span>
              {doubly && <span>prev {describe(selectedNode.prev)}</span>}
              <span>next {describe(selectedNode.next)}</span>
            </div>}
            Locally generated demonstration. Select a node to inspect its links or drag to rotate.
          </figcaption>
        </figure>
        {blocked ? <p className="operation-error" role="alert">{error || (pending ? 'Build the edited list to refresh the walkthrough.' : demo.message)}</p> :
          <WalkthroughControls total={demo.frames.length} currentStep={step} playing={run.playing} speed={speed}
            stepDuration={1125} showDots={demo.frames.length <= 12} next={next} previous={() => seek(step - 1)}
            reset={() => seek(0)} setPlaying={play} setSpeed={setSpeed}/>}
        <section className="step-note" aria-live="polite" aria-label="Current step">
          <h3>{frame.title}</h3><p>{frame.explanation}</p>
          {!demo.message && (step === last || frame.output) && <div className="output-line expected-output">
            <strong>{step === last ? 'Result' : 'Output so far'}</strong><code>{step === last ? demo.result : frame.output}</code>
          </div>}
        </section>
        <section className="card reference-card stack-playground list-playground" aria-label="Linked list playground">
          <div className="rail-heading"><SlidersHorizontal size={17}/><h2>Linked list playground</h2></div>
          <form className="operation-fields" onSubmit={event => { event.preventDefault(); build(draft); }}>
            <label className="operation-field operation-values">Values in order
              <input value={draft} placeholder="Empty list" onChange={event => { setDraft(event.target.value); setError(''); play(false); }}/>
            </label>
            <button className="action build-button">Build list</button>
            <button type="button" className="action" onClick={() => build('')}>Empty list</button>
            <button type="button" className="action" onClick={() => build(example(method).join(', '))}>Use example</button>
          </form>
          {method !== 'representation' && <form className="operation-fields" onSubmit={event => { event.preventDefault(); configure(input, true); }}>
            {labels.map((label, i) => <label key={label} className="operation-field operation-short">{label}
              {method === 'hasloop' ? <select value={input[i]} onChange={event => configure([event.target.value])}>
                <option value="-1">No cycle</option>
                {run.values.map((value, index) => <option key={index} value={index}>[{index}] {value}</option>)}
              </select> : <input value={input[i]} inputMode="numeric" onChange={event => {
                const args = [...input];
                args[i] = event.target.value;
                configure(args);
              }}/>}
            </label>)}
            <button className="action primary" disabled={!pending && !!demo.message}>Run {topic.title}</button>
          </form>}
          <p className="operation-note">Build with up to {limit} comma-separated integers. The last step saves the resulting list for the next operation. Reset replays the same example.</p>
        </section>
        <button className="action sequence-completion" disabled={done} onClick={() => onComplete(topic.id)}>
          <CheckCircle2 size={16}/>{done ? 'Completed' : 'Mark as completed'}
        </button>
      </div>
      <aside className="lesson-rail" aria-label="Lesson guide">
        <TopicGuideCard topic={topic} syntax={demo.syntax} complexity={topic.complexity}/>
        <SampleCard sample={demo.sample} line={frame.line} description="Read-only Java program"
          expectedOutput={demo.message ? undefined : demo.result}/>
      </aside>
    </div>
  </main>;
}
