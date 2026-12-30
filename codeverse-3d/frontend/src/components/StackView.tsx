import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Home, SlidersHorizontal } from 'lucide-react';
import { stackTopics, type CourseTopicId, type StackTopicId } from '../features/courseProgress';
import { readInteger } from '../features/simulation/arrayOperations';
import { buildStackDemo, defaultStackCapacity, maxStackCapacity, sampleStack, stackTabs, stackTitle, type StackDemo, type StackOperation } from '../features/stack/stack';
import StackScene from '../scenes/StackScene';
import LessonTabs from './LessonTabs';
import { SampleCard } from './LectureView';
import { WalkthroughControls } from './SimulationControls';
import TopicGuideCard from './TopicGuideCard';

type InputOperation = 'push' | 'search';
const defaultInputs = { push: '50', search: '30' };

type Run = {
  operation: StackOperation;
  values: readonly number[];
  capacity: number;
  demo: StackDemo;
  index: number;
  applied: boolean;
  playing: boolean;
  revision: number;
};

function prepare(operation: StackOperation, values: readonly number[], input: number, capacity: number, revision: number, playing = false): Run {
  return { operation, values, capacity, demo: buildStackDemo(operation, values, input, capacity), index: 0, applied: false, playing, revision };
}

function stepForward(run: Run): Run {
  const final = run.demo.steps.length - 1;
  if (run.index === final) return run;
  const index = run.index + 1;
  if (index === final && !run.applied) {
    return { ...run, index, values: run.demo.steps[final].values, applied: true, playing: false };
  }
  return { ...run, index };
}

export default function StackView({ activeId, dark, completed, onComplete, onTopicChange }: {
  activeId: string; dark: boolean; completed: CourseTopicId[];
  onComplete: (id: StackTopicId) => void; onTopicChange: (id: StackTopicId) => void;
}) {
  const topic = stackTopics.find(({ id }) => id === activeId) ?? stackTopics[0];
  const { operation } = topic;
  const [inputs, setInputs] = useState(defaultInputs);
  const [error, setError] = useState<InputOperation | 'capacity' | null>(null);
  const [capacityText, setCapacityText] = useState(String(defaultStackCapacity));
  const [speed, setSpeed] = useState(1);
  const inputOperation = operation === 'push' || operation === 'search' ? operation : null;
  const selectedInput = inputOperation ? readInteger(inputs[inputOperation]) : 0;
  const defaultInput = inputOperation ? Number(defaultInputs[inputOperation]) : 0;
  const [run, setRun] = useState(() => prepare(operation, sampleStack, defaultInput, defaultStackCapacity, 0));
  const step = run.demo.steps[run.index];
  const finalIndex = run.demo.steps.length - 1;
  const done = completed.includes(topic.id);

  if (run.operation !== operation) {
    setRun(prepare(operation, run.values, selectedInput ?? defaultInput, run.capacity, run.revision + 1));
  }

  useEffect(() => {
    if (run.applied && run.index === finalIndex && !done) onComplete(topic.id);
  }, [done, finalIndex, onComplete, run.applied, run.index, topic.id]);

  const blockedInput = !run.applied && run.index === 0 && selectedInput === null ? inputOperation : null;
  const next = useCallback(() => {
    if (blockedInput) {
      setError(blockedInput);
      return;
    }
    setRun(stepForward);
  }, [blockedInput, run.revision]);
  const setPlaying = useCallback((playing: boolean) => {
    if (playing && blockedInput) {
      setError(blockedInput);
      return;
    }
    setRun((current) => current.playing === playing ? current : { ...current, playing });
  }, [blockedInput]);

  function selectTab(tab: string) {
    const entry = stackTopics.find(({ operation }) => operation === tab);
    if (!entry || entry.id === topic.id) return;
    setError(null);
    onTopicChange(entry.id);
  }

  function editInput(action: InputOperation, text: string) {
    setInputs((current) => ({ ...current, [action]: text }));
    setError(null);
    if (action !== operation) return;
    const value = readInteger(text);
    setRun((current) => {
      if (value === null || current.index !== 0 || current.applied) return { ...current, playing: false };
      return prepare(action, current.values, value, current.capacity, current.revision);
    });
  }

  function startAction(action: InputOperation | 'pop' | 'peek', event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const usesInput = action === 'push' || action === 'search';
    const value = usesInput ? readInteger(inputs[action]) : 0;
    if (value === null && usesInput) {
      setError(action);
      return;
    }
    setError(null);
    onTopicChange(`stack/${action}`);
    setRun((current) => prepare(action, current.values, value ?? 0, current.capacity, current.revision + 1, true));
  }

  function resetStack() {
    setError(null);
    setRun((current) => prepare(operation, [], selectedInput ?? defaultInput, current.capacity, current.revision + 1));
  }

  function setCapacity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const capacity = readInteger(capacityText);
    if (capacity === null || capacity < 1 || capacity > maxStackCapacity) {
      setError('capacity');
      return;
    }
    setError(null);
    setCapacityText(String(capacity));
    setRun((current) => prepare(operation, [], selectedInput ?? defaultInput, capacity, current.revision + 1));
  }

  const size = step.values.length;
  const capacity = run.capacity;
  const reviewing = run.applied && step.values !== run.values;
  return <main className="main-area" id="lesson" tabIndex={-1}>
    <header className="lesson-intro">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <a href="#learn" aria-label="Learn"><Home size={14}/></a><span>/</span>{stackTitle}
      </nav>
      <h1>{stackTitle}</h1>
      <p>Last in, first out (LIFO)</p>
      <LessonTabs title={stackTitle} tabs={stackTabs} active={operation} onSelect={selectTab}/>
    </header>
    {stackTabs.filter(({ id }) => id !== operation).map(({ id }) =>
      <div key={id} hidden id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`}/>)}
    <div className="lesson-layout" id={`panel-${operation}`} role="tabpanel" aria-labelledby={`tab-${operation}`} tabIndex={0}>
      <div className="lesson-stage">
        <figure className="diagram" aria-label={`${topic.title} 3D visualization`}>
          <StackScene dark={dark} step={step} capacity={capacity} revision={run.revision}/>
          <figcaption className="chart-caption">
            <span className="stack-stats">
              <span><strong>Top index</strong> {size - 1}</span>
              <span><strong>Top value</strong> {size ? step.values[size - 1] : 'empty'}</span>
              <span><strong>Size</strong> {size}</span>
              <span><strong>Capacity</strong> {capacity} · {capacity - size} free</span>
            </span>
            Locally generated demonstration. Drag to rotate the diagram.
          </figcaption>
        </figure>
        <WalkthroughControls total={run.demo.steps.length} currentStep={run.index} playing={run.playing} speed={speed}
          next={next} previous={() => setRun((current) => ({ ...current, index: Math.max(0, current.index - 1), playing: false }))}
          reset={() => setRun((current) => ({ ...current, index: 0, playing: false }))}
          setPlaying={setPlaying} setSpeed={setSpeed} stepDuration={1350}/>
        <section className="step-note" aria-label="Current step" aria-live="polite" aria-atomic="true">
          <h3>{step.title}</h3><p>{step.explanation}</p>
          {step.result !== undefined && <div className="output-line"><strong>Result</strong><code>{step.result}</code></div>}
          <p className="sr-only">{size ? `Occupied slots 0 to ${size - 1}: ${step.values.join(', ')}.` : 'Empty stack.'}
            {' '}Available slots: {capacity - size}.{step.focus !== undefined && ` Highlighted slot: ${step.focus}.`}</p>
        </section>
        <section className="card reference-card stack-playground" aria-labelledby="stack-playground-title">
          <div className="rail-heading"><SlidersHorizontal size={17}/><h2 id="stack-playground-title">Stack playground</h2></div>
          <div className="stack-actions">
            <form className="operation-fields" onSubmit={setCapacity}>
              <label className="operation-field operation-short">Array capacity
                <input value={capacityText} inputMode="numeric" onChange={(event) => { setCapacityText(event.target.value); setError(null); }}
                  aria-invalid={error === 'capacity'} aria-describedby={error === 'capacity' ? 'stack-input-error' : 'stack-capacity-note'}/>
              </label>
              <button type="submit" className="action build-button">Set capacity</button>
            </form>
            {(['push', 'search'] as const).map((action) => <form key={action} className="operation-fields" onSubmit={(event) => startAction(action, event)}>
              <label className="operation-field operation-short">{action === 'push' ? 'Value to push' : 'Value to find'}
                <input value={inputs[action]} onChange={(event) => editInput(action, event.target.value)}
                  aria-invalid={error === action} aria-describedby={error === action ? 'stack-input-error' : undefined}/>
              </label>
              <button type="submit" className="action build-button">{action === 'push' ? 'Push' : 'Search'}</button>
            </form>)}
            <button type="button" className="action" onClick={() => startAction('pop')}>Pop</button>
            <button type="button" className="action" onClick={() => startAction('peek')}>Peek</button>
            <button type="button" className="action" onClick={resetStack}>Reset stack</button>
          </div>
          {error && <p className="operation-error" id="stack-input-error" role="alert">
            {error === 'capacity' ? `Enter a capacity from 1 to ${maxStackCapacity} for the 3D playground.`
              : `Enter a Java integer from −2,147,483,648 to 2,147,483,647 to ${error === 'push' ? 'push' : 'search for'}.`}
          </p>}
          <p id="stack-capacity-note" className="operation-note">Set capacity creates a new empty stack with 1–{maxStackCapacity} slots. Reset stack keeps the capacity.</p>
          {reviewing && <p className="operation-note">Viewing an earlier step. The playground currently holds {run.values.length} of {capacity} values.</p>}
        </section>
        <button type="button" className="action sequence-completion" disabled={done} onClick={() => onComplete(topic.id)}>
          <CheckCircle2 size={16} aria-hidden="true"/>{done ? 'Completed' : 'Mark as completed'}
        </button>
      </div>
      <aside className="lesson-rail" aria-label="Lesson guide">
        <TopicGuideCard topic={topic} complexity={topic.complexity} syntax={topic.syntax}/>
        <SampleCard sample={run.demo.sample} line={step.line} description="Read-only Java program"
          expectedOutput={run.demo.steps[finalIndex].result}/>
      </aside>
    </div>
  </main>;
}
