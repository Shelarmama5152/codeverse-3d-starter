import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Home, PencilLine, SlidersHorizontal } from 'lucide-react';
import type { StackApplicationId, stackApplications } from '../features/courseProgress';
import { buildApplication, buildHistory, historyExample, historyExercise, type TextAction } from '../features/stack/applications/applications';
import { applicationsTitle } from '../features/stack/applications/topics';
import type { ApplicationDemo } from '../features/stack/applications/trace';
import StackApplicationScene from '../scenes/StackApplicationScene';
import { SampleCard } from './LectureView';
import { WalkthroughControls } from './SimulationControls';
import TopicGuideCard from './TopicGuideCard';

const maxHistory = 24;

function visibleText(value: string) {
  return value === '' ? '""' : value;
}

function tileText(value: string) {
  return /^\s$/u.test(value) ? '␠' : value;
}

export default function StackApplicationView({ topic, dark, completed, onComplete }: {
  topic: typeof stackApplications[number]; dark: boolean; completed: boolean; onComplete: (id: StackApplicationId) => void;
}) {
  const application = topic.application;
  const history = application === 'undo-redo';
  const textOutput = history || application === 'string-reversal';
  const [input, setInput] = useState(topic.example as string);
  const [actions, setActions] = useState(historyExample);
  const [demo, setDemo] = useState(() => application === 'undo-redo' ? buildHistory(historyExample) : buildApplication(application, topic.example));
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = demo.steps.length - 1;
  const step = demo.steps[current];
  const finalResult = demo.steps[last].result;
  const next = useCallback(() => setCurrent((index) => Math.min(index + 1, last)), [last]);

  useEffect(() => {
    if (current === last && !demo.failed && !completed) onComplete(topic.id);
  }, [completed, current, demo.failed, last, onComplete, topic.id]);

  function replaceDemo(updated: ApplicationDemo, start = 0, autoplay = false) {
    setDemo(updated);
    setCurrent(start);
    setPlaying(autoplay);
    setRevision((value) => value + 1);
    setError('');
  }

  function build(value: string) {
    if (application === 'undo-redo') return;
    setPlaying(false);
    try {
      replaceDemo(buildApplication(application, value));
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Check the input and try again.');
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (history) appendAction({ kind: 'edit', text: input });
    else build(input);
  }

  function appendAction(action: TextAction) {
    setPlaying(false);
    if (action.kind === 'edit' && [...action.text].length > 28) {
      setError('Use at most 28 Unicode code points in each edit.');
      return;
    }
    if (actions.length >= maxHistory) {
      setError(`The walkthrough holds ${maxHistory} actions. Clear history to start a new one.`);
      return;
    }
    const updated = [...actions, action];
    setActions(updated);
    replaceDemo(buildHistory(updated), last - 1, true);
  }

  function loadHistory(updated: readonly TextAction[]) {
    setActions(updated);
    setInput('');
    replaceDemo(buildHistory(updated));
  }

  function practice() {
    if (history) loadHistory(historyExercise);
    else {
      setInput(topic.exercise);
      build(topic.exercise);
    }
  }

  const outputLabel = history ? 'Current text' : application === 'balanced-parentheses' ? 'Matched pairs' : 'Output';

  return <main className="main-area" id="lesson" tabIndex={-1}>
    <header className="lesson-intro">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <a href="#learn" aria-label="Learn"><Home size={14}/></a><span>/</span><a href="#stack">Stack</a><span>/</span>{applicationsTitle}
      </nav>
      <h1>{topic.title}</h1>
    </header>
    <div className="lesson-layout">
      <div className="lesson-stage">
        <figure className="diagram" aria-label={`${topic.title} 3D visualization`}>
          <div className="application-tokens">
            <strong>{history ? 'Actions' : 'Input'}</strong>
            {demo.tokens.length ? <ol aria-label={history ? 'Actions in order' : 'Current input tokens'}>
              {demo.tokens.map((token, index) => <li key={index} aria-current={step.active === index ? 'step' : undefined}
                data-related={step.related === index}>{tileText(token)}</li>)}
            </ol> : <span>Empty</span>}
          </div>
          <StackApplicationScene dark={dark} step={step} revision={revision}/>
          <figcaption className="chart-caption">
            <dl className="application-stacks">
              {step.stacks.map(({ label, slots, top, access }) => <div key={label}>
                <dt>{label} <span>· top = {top} · {top + 1} of {slots.length} used</span></dt>
                <dd>
                  <ol className="application-slot-list" aria-label={`${label} array slots`} tabIndex={0}>
                    {slots.map((value, index) => <li key={index} data-accessed={access?.index === index}
                      aria-current={index === top ? 'true' : undefined}>
                      <span>[{index}]</span><code>{value === null ? 'Free' : textOutput ? JSON.stringify(value) : value}</code>
                    </li>)}
                  </ol>
                </dd>
              </div>)}
            </dl>
            Locally generated demonstration. Drag to rotate the diagram.
          </figcaption>
        </figure>
        <WalkthroughControls total={demo.steps.length} currentStep={current} playing={playing} speed={speed}
          next={next} previous={() => { setPlaying(false); setCurrent((index) => Math.max(0, index - 1)); }}
          reset={() => { setPlaying(false); setCurrent(0); }} setPlaying={setPlaying} setSpeed={setSpeed}
          stepDuration={1050} showDots={last < 12}/>
        <section className="step-note" aria-label="Current step" aria-live="polite" aria-atomic="true">
          <h3>{step.title}</h3><p>{step.explanation}</p>
          <div className="output-line expected-output"><strong>{outputLabel}</strong><code>{textOutput ? visibleText(step.output) : step.output || '—'}</code></div>
          {step.result !== undefined && <div className="output-line expected-output" aria-label="Final result">
            <strong>{demo.failed ? 'Error' : 'Result'}</strong><code>{visibleText(step.result)}</code>
          </div>}
        </section>
        <button type="button" className="action sequence-completion" disabled={completed} onClick={() => onComplete(topic.id)}>
          <CheckCircle2 size={16} aria-hidden="true"/>{completed ? 'Completed' : 'Mark as completed'}
        </button>
      </div>
      <aside className="lesson-rail" aria-label="Lesson guide">
        <TopicGuideCard topic={topic} complexity={topic.complexity} stackUsage={topic.stackUsage}/>
        <section className="card reference-card sequence-inputs">
          <div className="rail-heading"><SlidersHorizontal size={17}/><h2>Walkthrough inputs</h2></div>
          <form className="operation-fields" onSubmit={submit}>
            <label className="operation-field operation-values">{history ? 'New text' : 'Custom input'}
              <input value={input} aria-invalid={!!error} aria-describedby={error ? 'application-error' : 'application-format'}
                onChange={(event) => { setInput(event.target.value); setError(''); setPlaying(false); }}/>
            </label>
            <button type="submit" className="action build-button">{history ? 'Apply text' : 'Build walkthrough'}</button>
            {history && <>
              <button type="button" className="action" onClick={() => appendAction({ kind: 'undo' })}>Undo</button>
              <button type="button" className="action" onClick={() => appendAction({ kind: 'redo' })}>Redo</button>
              <button type="button" className="action" onClick={() => loadHistory([])}>Clear history</button>
            </>}
          </form>
          <p id="application-format" className="operation-note">{topic.format}{history && ' New actions extend the recorded history. Use Clear history to start fresh.'}</p>
          {error && <p className="operation-error" id="application-error" role="alert">{error}</p>}
        </section>
        <SampleCard sample={demo.sample} line={step.line} description="Read-only Java program"
          expectedOutput={finalResult === undefined ? undefined : visibleText(finalResult)}/>
        <section className="card reference-card">
          <div className="rail-heading"><PencilLine size={17}/><h2>Practice</h2></div>
          <p className="concept-copy">{topic.practice}</p>
          <button type="button" className="action" onClick={practice}>Try exercise</button>
        </section>
      </aside>
    </div>
  </main>;
}
