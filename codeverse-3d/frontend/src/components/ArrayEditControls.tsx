import { useState } from 'react';
import { buildArrayLesson, readInteger } from '../features/simulation/arrayOperations';
import { useSimulationStore } from '../store/useSimulationStore';
import { platformCapacity } from '../types/simulation';

export default function ArrayEditControls() {
  const { lesson, currentStep, selectedIndex, playing, selectIndex, setLesson } = useSimulationStore();
  const step = lesson.steps[currentStep];
  const values = step.slots.flatMap((block) => block ? [block.value] : []);
  const [valueText, setValueText] = useState('');
  const [indexDraft, setIndexDraft] = useState<{ text: string; selection: number | null } | null>(null);
  const [error, setError] = useState<{ message: string; field?: 'index' | 'value' } | null>(null);
  const indexText = indexDraft && indexDraft.selection === selectedIndex
    ? indexDraft.text : String(selectedIndex ?? Math.min(values.length, platformCapacity - 1));
  const locked = playing || step.logical;

  function editArray(operation: 'insert' | 'delete') {
    if (locked) return;
    const inserting = operation === 'insert';
    if (inserting && values.length >= platformCapacity) {
      setError({ message: `All ${platformCapacity} practice slots are full. Delete a value before inserting another.` });
      return;
    }
    if (!inserting && values.length === 0) {
      setError({ message: 'The platform is empty. Insert a value before deleting one.' });
      return;
    }
    const index = readInteger(indexText);
    const lastIndex = inserting ? values.length : values.length - 1;
    if (index === null || index < 0 || index > lastIndex) {
      setError({
        field: 'index',
        message: lastIndex === 0 ? 'Enter index 0.' : `Choose an index from 0 to ${lastIndex} to ${operation} a value.`,
      });
      return;
    }
    const value = inserting ? readInteger(valueText) : 0;
    if (value === null) {
      setError({
        field: 'value',
        message: valueText.trim() ? 'Enter a whole number from −2,147,483,648 to 2,147,483,647.' : 'Enter an integer to insert.',
      });
      return;
    }

    setError(null);
    setIndexDraft(null);
    if (inserting) setValueText('');
    const edit = buildArrayLesson(operation, { values, index, value, order: 'ascending' });
    setLesson({ ...edit, platformEdit: true }, index);
  }

  return <form className="platform-editor" aria-label="Edit the practice array" onSubmit={(event) => {
    event.preventDefault();
    editArray('insert');
  }}>
    <div className="platform-editor-heading">
      <h3>Edit the practice array</h3>
      <span>{values.length} of {platformCapacity} slots used</span>
    </div>
    <div className="platform-fields">
      <label className="operation-field platform-value">
        Integer value
        <input value={valueText} disabled={locked} placeholder="e.g. 42" onChange={(event) => {
          setValueText(event.target.value);
          setError(null);
        }} aria-invalid={error?.field === 'value'} aria-describedby={error?.field === 'value' ? 'platform-error' : undefined}/>
      </label>
      <label className="operation-field platform-index">
        Index
        <input value={indexText} disabled={locked} inputMode="numeric" onChange={(event) => {
          const text = event.target.value;
          const index = readInteger(text);
          if (index !== null && index >= 0 && index < platformCapacity) {
            selectIndex(index);
            setIndexDraft(null);
          } else {
            setIndexDraft({ text, selection: selectedIndex });
          }
          setError(null);
        }} aria-invalid={error?.field === 'index'} aria-describedby={error?.field === 'index' ? 'platform-error' : undefined}/>
      </label>
      <button className="action insert-button" type="submit" disabled={locked}>Insert</button>
      <button className="action" type="button" disabled={locked} onClick={() => editArray('delete')}>Delete</button>
    </div>
    <p className="operation-note">Java arrays have fixed length. This simulation shows how to copy values into a new array. Outlined slots belong to the practice platform.</p>
    {locked && <p className="operation-pending">Finish or reset the walkthrough to edit again.</p>}
    {!locked && error && <p className="operation-error" id="platform-error" role="alert">{error.message}</p>}
  </form>;
}
