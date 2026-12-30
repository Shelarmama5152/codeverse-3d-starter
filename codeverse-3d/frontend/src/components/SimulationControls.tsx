import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Pause, Play, RotateCcw } from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';

export default function SimulationControls() {
  const { lesson: { steps, platformEdit }, currentStep, playing, speed, next, previous, reset, setPlaying, setSpeed } = useSimulationStore();
  return <WalkthroughControls total={steps.length} currentStep={currentStep} playing={playing} speed={speed}
    next={next} previous={previous} reset={reset} setPlaying={setPlaying} setSpeed={setSpeed}
    stepDuration={platformEdit ? 1150 : 1800}/>;
}

type WalkthroughControlsProps = {
  total: number;
  currentStep: number;
  playing: boolean;
  speed: number;
  next: () => void;
  previous: () => void;
  reset: () => void;
  setPlaying: (playing: boolean) => void;
  setSpeed: (speed: number) => void;
  stepDuration: number;
  showDots?: boolean;
};

export function WalkthroughControls({
  total, currentStep, playing, speed, next, previous, reset, setPlaying, setSpeed, stepDuration, showDots = true,
}: WalkthroughControlsProps) {
  const atStart = currentStep === 0;
  const atEnd = currentStep === total - 1;

  useEffect(() => {
    if (!playing) return;
    if (atEnd) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(next, stepDuration / speed);
    return () => window.clearTimeout(timer);
  }, [playing, currentStep, atEnd, stepDuration, speed, next, setPlaying]);

  function togglePlayback() {
    if (atEnd) {
      reset();
      setPlaying(true);
    } else {
      setPlaying(!playing);
    }
  }

  return <div className="playback" aria-label="Walkthrough controls">
    <div className="step-progress">
      <span>Step {currentStep + 1} of {total}</span>
      <progress aria-label="Walkthrough progress" value={currentStep + 1} max={total}/>
    </div>
    <div className="controls-row">
      <button type="button" className="action prev-btn" onClick={previous} disabled={atStart} aria-label="Previous step">
        <ArrowLeft size={15} aria-hidden="true"/> Prev
      </button>
      <button type="button" className="action primary" onClick={togglePlayback}>
        {playing && !atEnd ? <Pause size={17} aria-hidden="true"/> : <Play size={17} aria-hidden="true"/>}
        {atEnd ? 'Replay' : playing ? 'Pause' : 'Play'}
      </button>
        <button type="button" className="action next-btn" onClick={() => { setPlaying(false); next(); }} disabled={atEnd} title={atEnd ? 'You reached the final step' : undefined}>
          Next <ArrowRight size={16} aria-hidden="true"/>
        </button>
      <button type="button" className="action reset-btn" onClick={reset} aria-label="Reset walkthrough" title="Reset walkthrough">
        <RotateCcw size={16} aria-hidden="true"/>
      </button>
      <label className="speed-control">Speed
        <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
          <option value="0.5">0.5×</option><option value="1">1×</option>
          <option value="1.5">1.5×</option><option value="2">2×</option>
        </select>
      </label>
    </div>
    {showDots && <div className="step-dots" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} data-active={i === currentStep}/>)}</div>}
  </div>;
}

export function StepExplanation() {
  const { lesson: { steps }, currentStep } = useSimulationStore();
  const step = steps[currentStep];
  const complete = currentStep === steps.length - 1;

  return <section className="explanation" aria-label="Current step" aria-live="polite" aria-atomic="true">
    <p className="eyebrow">Step {currentStep + 1} of {steps.length} · Line {step.line}</p>
    <h3>{step.title}</h3>
    <p className="step-description">{step.explanation}</p>
    {step.result && <div className="output-line"><strong>Result</strong><code>{step.result}</code></div>}
    {complete && <div className="completion">
      <CheckCircle2 size={19} aria-hidden="true"/>
      <div><strong>Walkthrough complete</strong><p>Choose Replay to start again, or Previous to revisit a step.</p></div>
    </div>}
  </section>;
}
