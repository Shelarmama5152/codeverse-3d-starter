import { useSimulationStore } from '../store/useSimulationStore';
import { platformCapacity } from '../types/simulation';

export default function MemoryInspector() {
  const { slots, activeIndices } = useSimulationStore((state) => state.lesson.steps[state.currentStep]);
  const selectedIndex = useSimulationStore((state) => state.selectedIndex);
  const selectIndex = useSimulationStore((state) => state.selectIndex);
  const selected = selectedIndex === null ? null : slots[selectedIndex];

  return <div className="inspector-card">
    <div className="inspector-title"><h3>Array values</h3></div>
    <div className="memory-row">
      {Array.from({ length: platformCapacity }, (_, index) => {
        const block = slots[index];
        const text = block ? String(block.value) : 'Empty';
        const active = activeIndices.includes(index);
        return <button
          key={index}
          type="button"
          className={`memory-cell${active ? ' is-active' : ''}${block ? '' : ' is-empty'}`}
          aria-pressed={index === selectedIndex}
          aria-label={`Index ${index}, ${block ? `int value ${text}` : 'empty slot'}${active ? ', active in walkthrough' : ''}`}
          onClick={() => selectIndex(index)}
        >
          <span>Index {index}</span><b className={text.length > 5 ? 'long-value' : undefined}>{text}</b><small>{active ? 'Active' : block ? 'int' : '\u00a0'}</small>
        </button>;
      })}
    </div>
    <p className="slot-detail" aria-live="polite">
      {selectedIndex === null ? 'Select a platform slot to inspect it.' : <>
        Selected index <strong>{selectedIndex}</strong> · {selected ? <>Current value <strong>{selected.value}</strong></> : 'Empty platform slot'}
      </>}
    </p>
  </div>;
}
