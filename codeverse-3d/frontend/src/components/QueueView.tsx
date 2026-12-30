import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Home, PencilLine, SlidersHorizontal } from 'lucide-react';
import type { TopicGuide } from '../features/arrays-and-strings/course';
import type { CourseTopicId, QueueTopicId } from '../features/courseProgress';
import { readInteger } from '../features/simulation/arrayOperations';
import { buildQueueApplication, type ApplicationInput } from '../features/queue/applications';
import { buildQueueMethod } from '../features/queue/methods';
import { emptyQueue, endSlots, isQueueFull, sampleQueue, type QueueDemo, type QueueItem, type QueueState } from '../features/queue/model';
import {
  inserts, maxQueueCapacity, queueApplications, queueApplicationTitle, queueMethodSections, queueTitle, restrictionFor, type QueueApplication, type QueueOperation,
} from '../features/queue/topics';
import QueueScene from '../scenes/QueueScene';
import LessonTabs from './LessonTabs';
import { SampleCard } from './LectureView';
import { WalkthroughControls } from './SimulationControls';
import TopicGuideCard from './TopicGuideCard';

type Topic = TopicGuide & { id: QueueTopicId; title: string; complexity: string; syntax?: string };
type CourseProps = {
  activeId: string; dark: boolean; completed: CourseTopicId[];
  onComplete: (id: QueueTopicId) => void; onTopicChange: (id: QueueTopicId) => void;
};
type Playback = { demo: QueueDemo; step: number; playing: boolean; revision: number };
type WalkthroughProps = {
  section: string; intro?: string; topic: Topic; tabs: readonly { id: string; title: string }[]; tab: string;
  dark: boolean; done: boolean; playback: Playback; inputs: ReactNode; practice?: ReactNode;
  select: (tab: string) => void; mark: () => void; next: () => void; seek: (step: number) => void; play: (playing: boolean) => void;
};

function QueueWalkthrough({ section, intro, topic, tabs, tab, dark, done, playback, inputs, practice, select, mark, next, seek, play }: WalkthroughProps) {
  const [speed, setSpeed] = useState(1);
  const { demo, step, playing, revision } = playback;
  const frame = demo.steps[step];
  const queue = frame.queue;
  const { front, rear } = endSlots(queue);
  return <main className="main-area" id="lesson" tabIndex={-1}>
    <header className="lesson-intro">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <a href="#learn" aria-label="Learn"><Home size={14}/></a><span>/</span>
        <a href="#queue">{queueTitle}</a><span>/</span>{section}
      </nav>
      <h1>{section}</h1>
      {intro && <p>{intro}</p>}
      <LessonTabs title={section} tabs={tabs} active={tab} onSelect={select}/>
    </header>
    {tabs.filter(({ id }) => id !== tab).map(({ id }) => <div key={id} id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`} hidden/>)}
    <div className="lesson-layout" id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0}>
      <div className="lesson-stage">
        <figure className="diagram" aria-label={`${topic.title} 3D visualization`}>
          <QueueScene frame={frame} dark={dark} revision={revision}/>
          <figcaption className="chart-caption">
            <div className="stack-stats">
              <span><strong>{queue.kind === 'priority' ? 'Next slot' : 'Front slot'}</strong> {front < 0 ? '—' : front}</span>
              {queue.kind !== 'priority' && <span><strong>Rear slot</strong> {rear < 0 ? '—' : rear}</span>}
              <span><strong>Size</strong> {queue.size} / {queue.slots.length}</span>
              <span><strong>Free slots</strong> {queue.slots.length - queue.size}</span>
              {isQueueFull(queue) && <strong>Full</strong>}
            </div>
            <ol className="application-slot-list" aria-label="Queue array slots" tabIndex={0}>
              {queue.slots.map((entry, index) => <li key={index} data-accessed={frame.focus?.includes(index) ?? false} aria-current={index === front ? 'true' : undefined}>
                <span>[{index}]</span><code>{entry ? `${entry.label ?? entry.value}${entry.priority === undefined ? '' : ` p=${entry.priority}`}` : 'Free'}</code>
              </li>)}
            </ol>
            {frame.graph && <p>Seen vertices {frame.graph.seen.length ? frame.graph.seen.join(', ') : 'none'}</p>}
            Locally generated demonstration. Drag to rotate.
          </figcaption>
        </figure>
        <WalkthroughControls total={demo.steps.length} currentStep={step} playing={playing} speed={speed}
          stepDuration={1125} showDots={demo.steps.length <= 12} next={next} previous={() => seek(Math.max(0, step - 1))}
          reset={() => seek(0)} setPlaying={play} setSpeed={setSpeed}/>
        <section className="step-note" aria-label="Current step" aria-live="polite" aria-atomic="true">
          <h3>{frame.title}</h3><p>{frame.explanation}</p>
          {frame.result !== undefined
            ? <div className="output-line"><strong>{demo.failed ? 'Queue message' : 'Result'}</strong><code>{frame.result}</code></div>
            : frame.output !== undefined && <div className="output-line"><strong>Output so far</strong><code>{frame.output || '—'}</code></div>}
        </section>
        {inputs}
        <button type="button" className="action sequence-completion" disabled={done} onClick={mark}>
          <CheckCircle2 size={16} aria-hidden="true"/>{done ? 'Completed' : 'Mark as completed'}
        </button>
      </div>
      <aside className="lesson-rail" aria-label="Lesson guide">
        <TopicGuideCard topic={topic} syntax={topic.syntax} complexity={topic.complexity}/>
        <SampleCard sample={demo.sample} line={frame.line} description="Read-only Java program"
          expectedOutput={demo.steps[demo.steps.length - 1].result}/>
        {practice}
      </aside>
    </div>
  </main>;
}

type MethodSection = typeof queueMethodSections[number];
type MethodRun = Playback & { live: QueueState; operation: QueueOperation; committed: boolean };
const defaultItem = { value: 42, priority: 0 };

function prepare(queue: QueueState, operation: QueueOperation, input: QueueItem, revision: number, playing = false): MethodRun {
  return { live: queue, operation, demo: buildQueueMethod(queue, operation, input), step: 0, revision, playing, committed: false };
}

function QueueMethodsView({ activeId, section, dark, completed, onComplete, onTopicChange }: CourseProps & { section: MethodSection }) {
  const topic = section.topics.find(({ id }) => id === activeId) ?? section.topics[0];
  const { operation } = topic;
  const priority = section.kind === 'priority';
  const [capacityText, setCapacityText] = useState('5');
  const [valueText, setValueText] = useState('42');
  const [priorityText, setPriorityText] = useState('0');
  const [error, setError] = useState('');
  const [run, setRun] = useState(() => prepare(sampleQueue(section.kind, section.restriction), operation, defaultItem, 0));
  const value = readInteger(valueText);
  const priorityValue = priority ? readInteger(priorityText) : 0;
  const validItem = value !== null && priorityValue !== null;
  const input = { value: value ?? defaultItem.value, priority: priorityValue ?? defaultItem.priority };
  const blockedInput = !run.committed && run.step === 0 && inserts.includes(operation) &&
    !restrictionFor(operation, section.restriction) && !validItem;
  const done = completed.includes(topic.id);

  if (run.operation !== operation) setRun(prepare(run.live, operation, input, run.revision + 1));
  const advance = useCallback(() => {
    if (blockedInput) { setError('Enter a Java integer for each input.'); return; }
    setRun((current) => {
      const last = current.demo.steps.length - 1;
      if (current.step === last) return current;
      const step = current.step + 1;
      if (step === last && !current.committed) return { ...current, live: current.demo.queue, step, committed: true, playing: false };
      return { ...current, step };
    });
  }, [blockedInput, run.revision]);

  const play = useCallback((playing: boolean) => {
    if (playing && blockedInput) { setError('Enter a Java integer for each input.'); return; }
    setRun((current) => current.playing === playing ? current : { ...current, playing });
  }, [blockedInput]);

  useEffect(() => {
    if (!done && run.committed && run.step === run.demo.steps.length - 1) onComplete(topic.id);
  }, [done, onComplete, run.committed, run.demo.steps.length, run.step, topic.id]);

  function select(tab: string) {
    const next = section.topics.find(({ operation }) => operation === tab);
    if (next) { setError(''); onTopicChange(next.id); }
  }

  function action(method: QueueOperation) {
    if (restrictionFor(method, section.restriction)) return;
    if (inserts.includes(method) && !validItem) { setError('Enter a Java integer for each input.'); return; }
    select(method);
    setRun((current) => prepare(current.live, method, input, current.revision + 1, true));
  }

  function changeItem(field: 'value' | 'priority', text: string) {
    if (field === 'value') setValueText(text);
    else setPriorityText(text);
    setError('');
    const nextValue = field === 'value' ? readInteger(text) : value;
    const nextPriority = field === 'priority' ? readInteger(text) : priorityValue;
    if (!inserts.includes(operation)) return;
    setRun((current) => current.step === 0 && !current.committed && nextValue !== null && nextPriority !== null
      ? prepare(current.live, operation, { value: nextValue, priority: nextPriority }, current.revision)
      : { ...current, playing: false });
  }

  function reset(capacity: number) {
    setError('');
    setRun((current) => prepare(emptyQueue(section.kind, capacity, section.restriction), operation, input, current.revision + 1));
  }

  function capacity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = readInteger(capacityText);
    if (value === null || value < 1 || value > maxQueueCapacity) { setError(`Choose a capacity from 1 to ${maxQueueCapacity}.`); return; }
    setCapacityText(String(value));
    reset(value);
  }

  const deque = section.kind === 'deque';
  const form = <section className="card reference-card stack-playground" aria-label="Queue playground">
    <div className="rail-heading"><SlidersHorizontal size={17}/><h2>Queue playground</h2></div>
    <div className="stack-actions">
      <form className="operation-fields" onSubmit={capacity}>
        <label className="operation-field operation-short">Capacity<input inputMode="numeric" value={capacityText}
          onChange={(event) => { setCapacityText(event.target.value); setError(''); }}/></label>
        <button className="action build-button" type="submit">Set capacity</button>
      </form>
      <form className="operation-fields" onSubmit={(event) => { event.preventDefault(); action(deque ? 'insertRear' : 'enqueue'); }}>
        <label className="operation-field operation-short">Value<input value={valueText} onChange={(event) => changeItem('value', event.target.value)}/></label>
        {priority && <label className="operation-field operation-short">Priority<input value={priorityText} onChange={(event) => changeItem('priority', event.target.value)}/></label>}
        {deque && <button className="action" type="button" onClick={() => action('insertFront')} disabled={section.restriction === 'input'}>
          <ArrowRight size={15} aria-hidden="true"/>Insert front</button>}
        <button className="action build-button" type="submit">{deque ? 'Insert rear' : 'Enqueue'}{deque && <ArrowLeft size={15} aria-hidden="true"/>}</button>
      </form>
      <button className="action" type="button" onClick={() => action(deque ? 'deleteFront' : 'dequeue')}>
        {deque && <ArrowLeft size={15} aria-hidden="true"/>}{deque ? 'Delete front' : 'Dequeue'}
      </button>
      {deque && <button className="action" type="button" onClick={() => action('deleteRear')} disabled={section.restriction === 'output'}>
        Delete rear<ArrowRight size={15} aria-hidden="true"/></button>}
      <button className="action" type="button" onClick={() => reset(run.live.slots.length)}>Reset queue</button>
    </div>
    {error && <p className="operation-error" role="alert">{error}</p>}
    <p className="operation-note">Set a capacity of 1–{maxQueueCapacity} to start an empty queue. Operations update the playground at the final step.</p>
  </section>;
  return <QueueWalkthrough section={section.title} intro={section.intro} dark={dark} topic={topic}
    tabs={section.topics.map(({ operation, title }) => ({ id: operation, title }))} tab={operation} done={done}
    playback={run} inputs={form} select={select} mark={() => onComplete(topic.id)} next={advance} play={play}
    seek={(step) => setRun((current) => ({ ...current, step, playing: false }))}/>;
}

function QueueApplicationsView({ activeId, dark, completed, onComplete, onTopicChange }: CourseProps) {
  const selected = queueApplications.find(({ id }) => `queue/applications/${id}` === activeId) ?? queueApplications[0];
  const topic: Topic = { ...selected, id: `queue/applications/${selected.id}` };
  const defaults = (values: string): ApplicationInput => ({ values, quantum: '2', vertices: '5', start: '0' });
  const [input, setInput] = useState(() => defaults(selected.example));
  const [error, setError] = useState('');
  const [run, setRun] = useState<Playback & { application: QueueApplication }>(() => ({
    application: selected.id, demo: buildQueueApplication(selected.id, input), step: 0, playing: false, revision: 0,
  }));
  if (run.application !== selected.id) {
    const updated = defaults(selected.example);
    setInput(updated);
    setError('');
    setRun({ application: selected.id, demo: buildQueueApplication(selected.id, updated), step: 0, playing: false, revision: run.revision + 1 });
  }
  const last = run.demo.steps.length - 1;
  const done = completed.includes(topic.id);
  const next = useCallback(() => setRun((current) => ({ ...current, step: Math.min(current.step + 1, last) })), [last, run.revision]);
  const play = useCallback((playing: boolean) => setRun((current) => current.playing === playing ? current : { ...current, playing }), []);
  useEffect(() => {
    if (!done && run.step === last) onComplete(topic.id);
  }, [done, last, onComplete, run.step, topic.id]);

  function build(value: ApplicationInput) {
    try {
      const demo = buildQueueApplication(selected.id, value);
      setRun((current) => ({ ...current, demo, step: 0, playing: false, revision: current.revision + 1 }));
      setError('');
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Check the inputs.');
    }
  }

  function field(key: keyof ApplicationInput, label: string) {
    return <label className="operation-field operation-short">{label}<input inputMode="numeric" value={input[key]}
      onChange={(event) => { setInput({ ...input, [key]: event.target.value }); setError(''); play(false); }}/></label>;
  }

  return <QueueWalkthrough section={queueApplicationTitle} topic={topic} dark={dark} tab={selected.id} tabs={queueApplications}
    done={done} playback={run} next={next} play={play} seek={(step) => setRun((current) => ({ ...current, step, playing: false }))}
    mark={() => onComplete(topic.id)} select={(tab) => {
      const other = queueApplications.find(({ id }) => id === tab);
      if (other) onTopicChange(`queue/applications/${other.id}`);
    }}
    inputs={<section className="card reference-card stack-playground" aria-label="Application inputs">
      <div className="rail-heading"><SlidersHorizontal size={17}/><h2>Walkthrough inputs</h2></div>
      <form className="operation-fields queue-app-fields" onSubmit={(event) => { event.preventDefault(); build(input); }}>
        <label className="operation-field operation-values">{selected.id === 'bfs' ? 'Edges' : selected.id === 'printer' ? 'Page counts' : selected.id === 'round-robin' ? 'Burst lengths' : 'Priorities'}
          <input value={input.values} aria-describedby={error ? 'queue-app-error' : 'queue-app-format'}
            onChange={(event) => { setInput({ ...input, values: event.target.value }); setError(''); play(false); }}/>
        </label>
        {selected.id === 'round-robin' && field('quantum', 'Quantum')}
        {selected.id === 'bfs' && <>{field('vertices', 'Vertex count')}{field('start', 'Start vertex')}</>}
        <button className="action build-button" type="submit">Build walkthrough</button>
      </form>
      <p id="queue-app-format" className="operation-note">{selected.format}</p>
      {error && <p id="queue-app-error" className="operation-error" role="alert">{error}</p>}
    </section>}
    practice={<section className="card reference-card">
      <div className="rail-heading"><PencilLine size={17}/><h2>Practice</h2></div>
      <p className="concept-copy">{selected.practice}</p>
      <button className="action" type="button" onClick={() => { const example = defaults(selected.exercise); setInput(example); build(example); }}>Try exercise</button>
    </section>}/>;
}

export default function QueueView(props: CourseProps & { sectionId?: string }) {
  const section = queueMethodSections.find(({ id }) => id === props.sectionId) ?? queueMethodSections[0];
  return props.sectionId === 'applications' ? <QueueApplicationsView {...props}/>
    : <QueueMethodsView key={section.id} section={section} {...props}/>;
}
