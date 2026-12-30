import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { CheckCircle2, Home, SlidersHorizontal } from 'lucide-react';
import { arrayTabs, buildArrayDemo } from '../features/arrays-and-strings/arrays';
import { courseTitle, type CourseSection, type Demo, type Row, type TopicGuide } from '../features/arrays-and-strings/course';
import { buildStringDemo, stringExample, stringMethods, stringTabs } from '../features/arrays-and-strings/strings';
import { arrayTopics, stringTopics, type CourseTopicId, type SequenceTopicId } from '../features/courseProgress';
import IndexedSequenceScene from '../scenes/IndexedSequenceScene';
import { SampleCard } from './LectureView';
import { ArrayInputs, defaultArray, defaultArrayIndex, StringInputs } from './SequenceInputs';
import { WalkthroughControls } from './SimulationControls';
import LessonTabs from './LessonTabs';
import TopicGuideCard from './TopicGuideCard';

function rowSummary(row: Row) {
  const slots = row.cells.map((cell, index) => {
    const label = cell?.text ?? row.emptySlot ?? 'empty';
    return `index ${index + (row.offset ?? 0)}: ${label}${row.active?.includes(index) ? ' (highlighted)' : ''}`;
  }).join(', ');
  return `${row.label ?? 'Indexed blocks'}: ${slots || 'empty'}.`;
}

function DemoPanel({ tab, topic, dark, initial, inputs, completed, onComplete }: {
  tab: string; topic: TopicGuide & { id: SequenceTopicId; title: string }; dark: boolean; initial: () => Demo;
  inputs: (apply: (demo: Demo) => void, pause: () => void) => ReactNode;
  completed: boolean; onComplete: (id: SequenceTopicId) => void;
}) {
  const [{ id, demo, revision }, setDemo] = useState(() => ({ id: topic.id, demo: initial(), revision: 0 }));
  const [currentStep, setCurrentStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const step = demo.steps[currentStep];
  const finalIndex = demo.steps.length - 1;
  const { columns, rowCount } = useMemo(() => ({
    columns: Math.max(3, ...demo.steps.flatMap(({ rows }) => rows.map(({ cells }) => cells.length))),
    rowCount: Math.max(...demo.steps.map(({ rows }) => rows.length)),
  }), [demo]);
  const next = useCallback(() => setCurrentStep((current) => Math.min(current + 1, demo.steps.length - 1)), [demo]);

  // Switch the code, walkthrough, and playback position together when the selected method changes.
  if (id !== topic.id) {
    setDemo({ id: topic.id, demo: initial(), revision: revision + 1 });
    setCurrentStep(0);
    setPlaying(false);
  }

  useEffect(() => {
    if (!completed && currentStep === finalIndex) onComplete(topic.id);
  }, [completed, currentStep, finalIndex, onComplete, topic.id]);

  function seek(index: number) {
    setPlaying(false);
    setCurrentStep(index);
  }

  return <div className="lesson-layout" id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0}>
    <div className="lesson-stage">
      <section className="diagram" aria-label={`${topic.title} 3D visualization`}>
        <IndexedSequenceScene key={revision} dark={dark} rows={step.rows} columns={columns} rowCount={rowCount}/>
        <p className="chart-caption">Locally generated demonstration. Drag to rotate the diagram.</p>
      </section>
      <WalkthroughControls total={demo.steps.length} currentStep={currentStep} playing={playing} speed={speed}
        next={next} previous={() => seek(Math.max(0, currentStep - 1))} reset={() => seek(0)}
        setPlaying={setPlaying} setSpeed={setSpeed} stepDuration={1450} showDots={demo.steps.length <= 12}/>
      <section className="step-note" aria-label="Current step" aria-live="polite" aria-atomic="true">
        <h3>{step.title}</h3><p>{step.explanation}</p>
        {step.result !== undefined && <div className="output-line"><strong>Result</strong><code>{step.result}</code></div>}
        <p className="sr-only">{step.rows.map(rowSummary).join(' ')}</p>
      </section>
      <button type="button" className="action sequence-completion" disabled={completed} onClick={() => onComplete(topic.id)}>
        <CheckCircle2 size={16} aria-hidden="true"/>{completed ? 'Completed' : 'Mark as completed'}
      </button>
    </div>
    <aside className="lesson-rail" aria-label="Lesson guide">
      <TopicGuideCard topic={topic}/>
      <section className="card reference-card sequence-inputs">
        <div className="rail-heading"><SlidersHorizontal size={17}/><h2>Walkthrough inputs</h2></div>
        {inputs((updated) => {
          seek(0);
          setDemo((current) => ({ ...current, demo: updated, revision: current.revision + 1 }));
        }, () => setPlaying(false))}
      </section>
      <SampleCard sample={demo.sample} line={step.line} description="Read-only Java excerpt"
        expectedOutput={demo.expectedOutput ?? demo.steps[finalIndex].result}/>
    </aside>
  </div>;
}

export default function ArraysAndStringsView({ section, activeId, dark, completed, onComplete, onTopicChange }: {
  section: CourseSection; activeId: string; dark: boolean; completed: CourseTopicId[];
  onComplete: (id: SequenceTopicId) => void; onTopicChange: (id: SequenceTopicId) => void;
}) {
  const arrays = section === 'arrays';
  const title = arrays ? 'Arrays' : 'Strings';
  const tabs = arrays ? arrayTabs : stringTabs;
  const [values, setValues] = useState(defaultArray);
  const [text, setText] = useState<string>();
  const arrayTopic = arrayTopics.find(({ id }) => id === activeId) ?? arrayTopics[0];
  const stringTopic = stringTopics.find(({ id }) => id === activeId) ?? stringTopics[0];
  const method = stringTopic.method;
  const activeTab = arrays ? arrayTopic.tab : method ? 'methods' : 'representation';

  function selectTab(tab: string) {
    if (tab === activeTab) return;
    const topic = arrays ? arrayTopics.find(({ tab: id }) => tab === id)
      : tab === 'methods' ? stringTopics[1] : stringTopics[0];
    if (topic) onTopicChange(topic.id);
  }

  return <main className="main-area" id="lesson" tabIndex={-1}>
    <header className="lesson-intro">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <a href="#learn" aria-label="Learn"><Home size={14}/></a><span>/</span>{courseTitle}<span>/</span>{title}
      </nav>
      <h1>{title}</h1>
      <LessonTabs title={title} tabs={tabs} active={activeTab} onSelect={selectTab}/>
    </header>
    {tabs.filter(({ id }) => id !== activeTab).map(({ id }) =>
      <div key={id} hidden id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`}/>)}
    {arrays
      ? <DemoPanel key={activeTab} tab={activeTab} topic={arrayTopic} dark={dark}
          completed={completed.includes(arrayTopic.id)} onComplete={onComplete}
          initial={() => buildArrayDemo(arrayTopic.tab, {
            values, index: defaultArrayIndex(values), value: 42, algorithm: 'bubble', order: 'ascending',
          })}
          inputs={(apply, pause) => <ArrayInputs tab={arrayTopic.tab} values={values} saveValues={setValues} apply={apply} pause={pause}/>}/>
      : <DemoPanel key={activeTab} tab={activeTab} topic={{ ...(method ? stringMethods[method] : stringTabs[0]), ...stringTopic }} dark={dark}
          completed={completed.includes(stringTopic.id)} onComplete={onComplete}
          initial={() => {
            const { source, args } = stringExample(method, text);
            return buildStringDemo(source, method, ...args);
          }}
          inputs={(apply, pause) => <StringInputs method={method} text={text} saveText={setText} apply={apply} pause={pause}
            selectMethod={(name) => onTopicChange(`strings/${name}`)}/>}/>}
  </main>;
}
