import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, Home, PencilLine, SlidersHorizontal } from 'lucide-react';
import { countCompleted, type CourseTopicId } from '../features/courseProgress';
import { coreTitle, coreUnits, sectionLabel, unitLabel } from '../features/core-java/course';
import { initialRows } from '../features/core-java/database';
import { initialValues, validate, type CoreId, type CoreTopic, type Student, type Unit, type Values } from '../features/core-java/model';
import CoreJavaScene from '../scenes/CoreJavaScene';
import DesktopPreview from './DesktopPreview';
import LessonTabs from './LessonTabs';
import { SampleCard } from './LectureView';
import { WalkthroughControls } from './SimulationControls';
import CoreReview from './CoreReview';
import { basicReading } from '../features/core-java/reading-basics';
import { objectReading } from '../features/core-java/reading-objects';
import { threadReading } from '../features/core-java/reading-threads';
import { appliedReading } from '../features/core-java/reading-applied';
import { labReading } from '../features/core-java/reading-labs';

const reading = { ...basicReading, ...objectReading, ...threadReading, ...appliedReading, ...labReading };
const relatedReading: Record<string, string> = {
  'package-lab': 'custom', validation: 'throw', counter: 'locks', registration: 'controls', 'local-tcp': 'tcp', 'local-udp': 'udp',
};
const visualTopics = new Set([
  'runtime', 'compile', 'objects', 'gc', 'inheritance', 'override', 'try', 'throw', 'lifecycle', 'locks',
  'events', 'delegation', 'listeners', 'tcp', 'udp', 'tiers', 'result-set', 'crud', 'management',
  'validation', 'counter', 'local-tcp', 'local-udp',
]);

type Navigation = { activeId: string; completed: CourseTopicId[] };

function currentTopic(unit: Unit, id: string) {
  return unit.topics.find(topic => topic.id === id) ?? unit.topics[0];
}

export function CoreNavigation({ unit, activeId, completed }: Navigation & { unit?: Unit }) {
  const active = unit && currentTopic(unit, activeId);
  useLayoutEffect(() => {
    const link = document.querySelector<HTMLElement>('.core-nav a[aria-current]');
    const nav = link?.parentElement;
    if (link && nav) nav.scrollTop = link.offsetTop - nav.clientHeight / 2;
  }, [active]);
  return <details className="course-tree core-nav" open={!!unit}>
    <summary><BookOpen size={17} aria-hidden="true"/>01. {coreTitle}<ChevronDown size={15} aria-hidden="true"/></summary>
    <p className="operation-note">60 hours · 6 units</p>
    {coreUnits.map(group => {
      const done = countCompleted(group.topics, completed);
      return <details key={group.id} className="stack-application-tree" open={unit === group}>
        <summary><span>{unitLabel(group)}<small>{group.hours ? group.hours + ' hrs · ' : ''}{done} / {group.topics.length} complete</small></span>
          <ChevronDown size={14} aria-hidden="true"/></summary>
        <nav className="lecture-links" aria-label={group.title}>
          {group.topics.map(topic => <a key={topic.id} href={'#' + topic.id}
            aria-current={active === topic && !activeId.endsWith('/review') ? 'page' : undefined}>
            <span className="lecture-number"/><span>{sectionLabel(topic)} · {topic.title}</span>
            {completed.includes(topic.id) && <CheckCircle2 size={14} aria-label="Complete"/>}
          </a>)}
          {group.hours && <a href={'#core-java/' + group.id + '/review'}
            aria-current={activeId === 'core-java/' + group.id + '/review' ? 'page' : undefined}>Unit practice and revision test</a>}
        </nav>
      </details>;
    })}
  </details>;
}

type LessonProps = {
  topic: CoreTopic; dark: boolean; done: boolean; complete: (id: CoreId) => void;
};
function start(topic: CoreTopic, input: Values, rows: Student[], playing = false) {
  return { input, rows, step: 0, playing, walk: topic.build(input, rows) };
}

function Lesson({ topic, dark, done, complete }: LessonProps) {
  const content = reading[relatedReading[topic.slug] ?? topic.slug];
  const visual = visualTopics.has(topic.slug);
  const interactive = visual || !!topic.preview || !!topic.fields?.length;
  const [draft, setDraft] = useState(() => initialValues(topic));
  const [run, setRun] = useState(() => start(topic, draft, initialRows));
  const [saved, setSaved] = useState(initialRows);
  const [speed, setSpeed] = useState(1);
  const { walk, step, playing } = run;
  const frame = walk.steps[step];
  const last = walk.steps.length - 1;
  const error = validate(topic, draft);
  const atEnd = !error && step === last;
  const rows = walk.rows && step >= walk.changedAt! ? walk.rows : run.rows;
  const writable = !!walk.rows && !!topic.requirements;
  const deleting = run.input.action === 'DELETE' && step === walk.changedAt && rows.length < run.rows.length;

  useEffect(() => {
    if (!atEnd) return;
    if (interactive && !done) complete(topic.id);
    if (walk.rows) setSaved(walk.rows);
  }, [atEnd, complete, done, interactive, topic.id, walk]);
  const play = useCallback((playing: boolean) => {
    setRun(current => ({ ...current, playing }));
  }, []);
  const next = useCallback(() => setRun(current => ({
    ...current, step: Math.min(current.step + 1, current.walk.steps.length - 1),
  })), []);
  function seek(index: number) {
    setRun(current => ({ ...current, playing: false, step: index }));
  }
  function edit(key: string, value: string) {
    const input = { ...draft, [key]: value };
    if (key === 'action' && value === 'SELECT') input.id = '1';
    if (key === 'action' && !input.name.trim()) input.name = 'Mira';
    setDraft(input);
    if (validate(topic, input)) play(false);
    else setRun(start(topic, input, saved));
  }
  function execute() {
    if (!error) setRun(start(topic, draft, saved, true));
  }

  const fields = topic.fields?.map(field => {
    const { key, label, options, range } = field;
    if (key === 'name' && ['Search','SELECT','DELETE'].includes(draft.action)) return null;
    if (key === 'id' && draft.action === 'SELECT') return null;
    return <label key={key} className={'operation-field ' + (range || options ? 'operation-short' : 'operation-values')}>
      {label}
      {options ? <select value={draft[key]} onChange={e => edit(key,e.target.value)}>
        {options.map(option => <option key={option}>{option}</option>)}
      </select> : <input value={draft[key]} inputMode={range ? 'numeric' : 'text'} maxLength={field.max ?? 9}
        onChange={e => edit(key,e.target.value)}/>}
    </label>;
  });
  return <div id={'panel-' + topic.id} role="tabpanel" aria-labelledby={'tab-' + topic.id}>
    <article className="card reference-card core-reading">
      <h2>{topic.title}</h2>
      <p>{topic.theory}</p>
      <h3>{topic.requirements ? 'Objective and requirements' : 'Why it matters'}</h3>
      <p>{content.why}</p>
      {topic.requirements && <p>{topic.requirements}</p>}
      <h3>Key concepts and keywords</h3>
      <dl>{content.concepts.map(([term, explanation]) => <div key={term}>
        <dt>{term}</dt><dd>{explanation}</dd>
      </div>)}</dl>
      {topic.slug === 'objects' && <figure className="core-memory" aria-label="Stack references and heap objects">
        <div><h3>Stack frame for main</h3><code>Demo a → object 1</code><br/><code>Demo b → object 2</code></div>
        <div><h3>Heap</h3><code>Object 1 · points = 12</code><br/><code>Object 2 · points = 0</code></div>
        <figcaption>With the example input 12, the two references point to separate objects. Assigning b = a would make both point to object 1.</figcaption>
      </figure>}
      <h3>Syntax</h3><pre><code>{topic.syntax}</code></pre>
      <h3>Common mistake</h3><p>{topic.mistake}</p>
    </article>
    <div className={visual || topic.preview ? 'lesson-layout' : 'lesson-layout core-text-example'}>
    <div className="lesson-stage">
      {visual && <figure className="diagram" aria-label={topic.title + ' demonstration'}>
        <CoreJavaScene topic={topic} dark={dark} walk={walk} index={step} jump={i => { if (!error) seek(i); }}/>
        <figcaption className="chart-caption">Locally simulated · {walk.labels[frame.focus]} · Drag to rotate
          {run.input.message && <p>Loopback 127.0.0.1 · Sample ports 51000 → 51001</p>}
        </figcaption>
      </figure>}
      {topic.diagram === 'runtime' && <div className="runtime-layers" role="group" aria-label="Explore the runtime layers">
        <button aria-pressed={step === 0} onClick={() => seek(0)}>JDK · tools</button>
        <div>
          <button aria-pressed={step === 1} onClick={() => seek(1)}>JRE · runtime</button>
          <div><button aria-pressed={step === 2} onClick={() => seek(2)}>JVM · execution</button></div>
        </div>
      </div>}
      {topic.preview ? <DesktopPreview topic={topic} input={draft} fields={fields} execute={execute} output={atEnd ? walk.output : ''}
        last={last} seek={seek}/> : fields && <section className="card reference-card core-fields">
        <div className="rail-heading"><SlidersHorizontal size={16}/><h2>{writable ? 'Student records' : 'Example inputs'}</h2></div>
        <form className="operation-fields" onSubmit={e => { e.preventDefault(); execute(); }}>
          {fields}
          <button className="action build-button" disabled={!!error}>{writable ? 'Run ' + draft.action : 'Run example'}</button>
        </form>
      </section>}
      {error && <p role="alert" className="operation-error">{error} Showing the last valid example.</p>}
      {walk.rows && <section className="card reference-card core-records">
        <div className="rail-heading"><h2>Students · local simulation</h2>
          {writable && <button className="action" onClick={() => {
            const input = initialValues(topic);
            setDraft(input); setSaved(initialRows); setRun(start(topic, input, initialRows));
          }}>Restore sample</button>}
        </div>
        <table><thead><tr><th>ID</th><th>Name</th></tr></thead><tbody>
          {(deleting ? run.rows : rows).map(row => <tr key={row.id + ':' + row.name}
            data-removing={deleting && row.id === +run.input.id}
            data-focus={String(row.id) === frame.values[2] && frame.values[0] === 'Cursor'
              || row.id === +run.input.id && step >= walk.changedAt! && run.input.action !== 'SELECT'}>
            <td>{row.id}</td><td>{row.name}</td></tr>)}
          {!rows.length && !deleting && <tr><td colSpan={2}>No students</td></tr>}
        </tbody></table>
        {writable && <p className="operation-note">Finish a run to keep its changes for the next operation in this lab. Reset replays the same starting rows.</p>}
      </section>}
      {interactive ? <fieldset className="core-playback" disabled={!!error}>
        <WalkthroughControls total={walk.steps.length} currentStep={step} playing={playing} speed={speed} showDots={walk.steps.length <= 12}
          stepDuration={1600} previous={() => seek(step - 1)} reset={() => seek(0)} setPlaying={play} next={next} setSpeed={setSpeed}/>
      </fieldset> : <section className="card reference-card core-reading">
        <h2>How the example works</h2>
        <ol>{walk.steps.map((item, index) => <li key={index}>
          <button className="action core-line" aria-pressed={index === step} onClick={() => seek(index)}>Line {item.line}</button> {item.note}
        </li>)}</ol>
      </section>}
      {atEnd && <div className="output-line expected-output"><strong>Simulated result</strong><code>{walk.output}</code></div>}
      {topic.guide && <section className="card reference-card core-project">
        <h2 className="rail-heading">Project steps</h2>
        <ol>{topic.guide.map(item => <li key={item}>{item}</li>)}</ol>
      </section>}
      <section className="card reference-card core-practice core-reading">
        <div className="rail-heading"><PencilLine size={16}/><h2>{topic.requirements ? 'Practice task' : 'Try it'}</h2></div>
        <p className="concept-copy">{topic.practice}</p>
        <h3>Interview and exam points</h3><p>{content.exam}</p>
        <h3>Revision summary</h3><p>{content.recap}</p>
      </section>
      <button className="action sequence-completion" disabled={done} onClick={() => complete(topic.id)}>
        <CheckCircle2 size={16}/>{done ? 'Completed' : 'Mark as completed'}
      </button>
    </div>
    <aside className="lesson-rail" aria-label="Lesson guide">
      <section className="card reference-card" aria-live="polite">
        <h2 className="rail-heading">Current step</h2><p className="concept-copy">{frame.note}</p>
      </section>
      <SampleCard sample={walk.sample} line={frame.line} description={topic.requirements ? 'Read-only practical' : 'Read-only illustrative example'} expectedOutput={walk.output}/>
    </aside>
    </div>
  </div>;
}

export default function CoreJavaView({ unit, activeId, completed, onComplete, onTopicChange, dark }: Navigation & {
  unit: Unit; onComplete: (id: CoreId) => void; onTopicChange: (id: CoreId) => void; dark: boolean;
}) {
  const topic = currentTopic(unit, activeId);
  const reviewing = !!unit.hours && activeId === 'core-java/' + unit.id + '/review';
  useLayoutEffect(() => {
    const tab = document.getElementById('tab-' + topic.id);
    if (tab?.parentElement) tab.parentElement.scrollLeft = tab.offsetLeft - tab.parentElement.offsetLeft - 8;
  }, [topic.id]);
  return <main className="main-area core-course" id="lesson" tabIndex={-1}>
    <header className="lesson-intro">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <a href="#learn" aria-label="Learn"><Home size={14}/></a><span>/</span>
        <a href="#core-java">{coreTitle}</a><span>/</span>{unit.hours ? 'Unit ' + unit.id : unit.title}
      </nav>
      <h1>{unit.title}</h1>
      <p>{reviewing ? unit.hours + ' hours · Unit review' : (unit.hours ? unit.hours + ' hours · Section ' + topic.section : sectionLabel(topic)) + ' · ' + topic.title}</p>
      {unit.hours && <a className="action core-review-link" href={reviewing ? '#' + unit.topics[0].id : '#core-java/' + unit.id + '/review'}>
        {reviewing ? 'Back to unit lessons' : 'Unit practice and revision test'}
      </a>}
      {!reviewing && <div className="list-tabs"><LessonTabs title={unit.title} tabs={unit.topics} active={topic.id}
        onSelect={id => onTopicChange(id as CoreId)}/></div>}
    </header>
    {!reviewing && unit.topics.filter(item => item !== topic).map(({ id }) =>
      <div hidden key={id} id={'panel-' + id} role="tabpanel" aria-labelledby={'tab-' + id}/>)}
    {reviewing ? <CoreReview key={unit.id} unit={unit}/> :
      <Lesson key={topic.id} topic={topic} dark={dark} done={completed.includes(topic.id)} complete={onComplete}/>}
  </main>;
}
