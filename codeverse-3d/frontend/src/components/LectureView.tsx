import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { ArrowRight, Check, CheckCircle2, Code2, Copy, Home, Layers3, SlidersHorizontal } from 'lucide-react';
import { buildWalkthrough, growthRates, lectures, type Lecture, type LectureId, type LectureStep } from '../features/foundations/lectures';
import LectureScene from '../scenes/LectureScene';
import CodeEditor from './CodeEditor';
import { WalkthroughControls } from './SimulationControls';

const conceptTitles = { 'big-o': 'Big O notation', 'memory-and-references': 'Java references', recursion: 'The call stack' };
const descriptions = ['stays constant', 'halves the remaining input', 'grows with n', 'grows with n²'];

function VisualSummary({ step, inspect }: { step: LectureStep; inspect: (index: number) => void }) {
  if (step.kind === 'growth') return <div className="rate-list" aria-label="Work counts at the selected input size">
    {growthRates.map((rate, i) => <button type="button" key={rate.label} onClick={() => inspect(i)} aria-pressed={step.focus === i}>
      <i aria-hidden="true"/><span><b>{rate.notation}</b> {descriptions[i]}</span><strong>{step.counts[i]} {step.counts[i] === 1 ? 'step' : 'steps'}</strong>
    </button>)}
  </div>;
  if (step.kind === 'memory') return <div className="concept-summary">
    <div><h3>Call stack</h3>{step.frames.length ? [...step.frames].reverse().map(({ method, variables }) =>
      <p key={method}><b>{method}</b> · {variables.map(({ name, value }) => `${name} = ${value}`).join(', ') || 'No locals yet'}</p>) : <p>Empty</p>}</div>
    <div><h3>Heap</h3><p>{step.object ? `Box #1 · value = ${step.object.value}${step.object.eligible ? ' · Eligible for collection' : ''}` : 'No objects yet'}</p></div>
  </div>;
  return <div className="concept-summary">
    <div><h3>Call stack, top first</h3><p>{[...step.calls].reverse().map((n) => `factorial(${n})`).join(' → ') || 'Empty'}</p></div>
    <div><h3>{step.answer === undefined ? 'Last return' : 'Answer'}</h3><p>{step.returned ? `factorial(${step.returned.argument}) returned ${step.returned.value}` : 'No returns yet'}</p></div>
  </div>;
}

export function SampleCard({ sample, line, description = 'Read-only (not executed)', expectedOutput }: {
  sample: string; line: number; description?: string; expectedOutput?: string;
}) {
  const [copyStatus, setCopyStatus] = useState('');
  useEffect(() => {
    if (!copyStatus) return;
    const timer = window.setTimeout(() => setCopyStatus(''), 2000);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);
  return <section className="card reference-card" aria-labelledby="sample-title">
    <div className="rail-heading"><Code2 size={18}/><h2 id="sample-title">Java example</h2>
      <button className="copy-code" aria-label="Copy Java example" title="Copy Java example" onClick={async () => {
        try { await navigator.clipboard.writeText(sample); setCopyStatus('Copied'); }
        catch { setCopyStatus('Select the code to copy'); }
      }}>{copyStatus === 'Copied' ? <Check size={15}/> : <Copy size={15}/>}</button></div>
    <CodeEditor sample={sample} line={line}/>
    <p className="code-foot"><span role="status">{copyStatus || description}</span><span>Simulation · Line {line}</span></p>
    {expectedOutput !== undefined && <div className="output-line expected-output"><strong>Expected output</strong><code>{expectedOutput}</code></div>}
  </section>;
}

export default function LectureView({ lecture, dark, onComplete }: {
  lecture: Lecture; dark: boolean; onComplete: (id: LectureId) => void;
}) {
  const [input, setInput] = useState<number>(lecture.input?.initial ?? 0);
  const [currentStep, setCurrentStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const { sample, steps } = useMemo(() => buildWalkthrough(lecture.id, input), [lecture.id, input]);
  const step = steps[currentStep];
  const complete = currentStep === steps.length - 1;
  const nextLecture = lectures[lectures.findIndex(({ id }) => id === lecture.id) + 1];
  const next = useCallback(() => setCurrentStep((current) => Math.min(current + 1, steps.length - 1)), [steps.length]);

  useEffect(() => { if (complete) onComplete(lecture.id); }, [complete, lecture.id, onComplete]);
  function seek(index: number) { setPlaying(false); setCurrentStep(index); }
  function inspectGrowth(index: number) { seek(index + 1); }

  return <main className="main-area lesson-layout" id="lesson" tabIndex={-1}>
    <div className="lesson-stage">
      <header className="lesson-intro">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <a href="#learn" aria-label="Learn"><Home size={14}/></a><span>/</span>Foundations<span>/</span>{lecture.title}
        </nav>
        <h1>{lecture.title}</h1><p>{lecture.intro}</p>
      </header>
      <section className="diagram" aria-label={lecture.visual}>
        <LectureScene step={step} dark={dark} inspect={inspectGrowth}/>
        <p className="chart-caption">{step.kind === 'growth' ? 'Read each group from left to right as input grows. Each platform uses its own height scale.' : 'Drag to rotate the diagram.'}</p>
      </section>
      <WalkthroughControls total={steps.length} currentStep={currentStep} playing={playing} speed={speed}
        next={next} previous={() => seek(Math.max(0, currentStep - 1))} reset={() => seek(0)}
        setPlaying={setPlaying} setSpeed={setSpeed} stepDuration={2600}/>
      <section className="step-note" aria-label="Current step" aria-live="polite" aria-atomic="true">
        <h3>{step.title}</h3><p>{step.explanation}</p>
        {complete && <div className="recap"><h4><CheckCircle2 size={16}/>Recap</h4><p>{lecture.recap}</p>
          <a className="lecture-next" href={nextLecture ? `#${nextLecture.id}` : '#progress'}>{nextLecture ? 'Next lecture' : 'View progress'}<ArrowRight size={15}/></a>
        </div>}
      </section>
    </div>
    <aside className="lesson-rail" aria-label="Lesson guide">
      <section className="card reference-card">
        <div className="rail-heading"><Layers3 size={18}/><h2>Concept · {conceptTitles[lecture.id]}</h2></div>
        <p className="concept-copy">{lecture.theory}</p>
        <VisualSummary step={step} inspect={inspectGrowth}/>
      </section>
      <SampleCard sample={sample} line={step.line}/>
      {lecture.input && <section className="card reference-card input-card">
        <div className="rail-heading"><SlidersHorizontal size={17}/><label htmlFor="lesson-input">{lecture.input.label}</label><output htmlFor="lesson-input">n = {input}</output></div>
        <input id="lesson-input" type="range" min={lecture.input.min} max={lecture.input.max} step={1} value={input}
          style={{ '--range-fill': `${100 * (input - lecture.input.min) / (lecture.input.max - lecture.input.min)}%` } as CSSProperties}
          onChange={(e) => { setInput(Number(e.target.value)); seek(0); }}/>
        <div className="range-ticks" aria-hidden="true">{(lecture.id === 'big-o' ? [1, 8, 16, 24, 32] : [0, 1, 2, 3, 4, 5]).map((n) => <span key={n}>{n}</span>)}</div>
      </section>}
    </aside>
  </main>;
}
