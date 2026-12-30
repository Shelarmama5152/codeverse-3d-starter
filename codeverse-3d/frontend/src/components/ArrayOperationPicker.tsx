import { useState, type FormEvent } from 'react';
import { arrayOperations, buildArrayLesson, readInteger, type ArrayOperation, type SortOrder } from '../features/simulation/arrayOperations';
import { arrayDemoLesson } from '../features/simulation/demoTrace';
import { useSimulationStore } from '../store/useSimulationStore';

const initialValues = arrayDemoLesson.steps[arrayDemoLesson.steps.length - 1].slots.flatMap((block) => block ? [block.value] : []);
const maxValues = 5;
type Field = 'values' | 'index' | 'value';

export default function ArrayOperationPicker() {
  const setLesson = useSimulationStore((state) => state.setLesson);
  const platformEdit = useSimulationStore((state) => state.lesson.platformEdit);
  const [operation, setOperation] = useState<ArrayOperation | 'demo'>('demo');
  const [appliedValues, setAppliedValues] = useState(initialValues);
  const [valuesText, setValuesText] = useState(initialValues.join(', '));
  const [indexText, setIndexText] = useState('0');
  const [valueText, setValueText] = useState('0');
  const [order, setOrder] = useState<SortOrder>('ascending');
  const [changed, setChanged] = useState(false);
  const [error, setError] = useState<{ field: Field; message: string } | null>(null);
  const needsIndex = operation === 'update' || operation === 'insert' || operation === 'delete';
  const needsValue = operation === 'update' || operation === 'insert' || operation === 'search';

  function choose(next: ArrayOperation | 'demo') {
    const index = Math.min(2, appliedValues.length - 1);
    const value = next === 'search' ? appliedValues[index] : 42;
    setOperation(next);
    setIndexText(String(index));
    setValueText(String(value));
    setOrder('ascending');
    setError(null);
    setChanged(valuesText !== appliedValues.join(', '));
    setLesson(next === 'demo' ? arrayDemoLesson : buildArrayLesson(next, {
      values: appliedValues, index, value, order: 'ascending',
    }));
  }

  function edit() {
    setChanged(true);
    setError(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (operation === 'demo' || platformEdit) return;

    const entries = valuesText.split(',');
    if (!valuesText.trim() || entries.length > maxValues) {
      setError({ field: 'values', message: `Enter 1 to ${maxValues} integers separated by commas.` });
      return;
    }
    const values = [];
    for (const entry of entries) {
      const value = readInteger(entry);
      if (value === null) {
        setError({ field: 'values', message: 'Use comma-separated whole numbers from −2,147,483,648 to 2,147,483,647.' });
        return;
      }
      values.push(value);
    }

    const maxIndex = operation === 'insert' ? values.length : values.length - 1;
    const index = needsIndex ? readInteger(indexText) : 0;
    if (index === null || index < 0 || index > maxIndex) {
      setError({ field: 'index', message: maxIndex === 0 ? 'This array has one slot. Enter index 0.' : `Enter a whole-number index from 0 to ${maxIndex}.` });
      return;
    }
    const value = needsValue ? readInteger(valueText) : 0;
    if (value === null) {
      setError({ field: 'value', message: 'Enter a whole number from −2,147,483,648 to 2,147,483,647.' });
      return;
    }

    setAppliedValues(values);
    setValuesText(values.join(', '));
    setChanged(false);
    setError(null);
    setLesson(buildArrayLesson(operation, { values, index, value, order }));
  }

  function fieldError(field: Field) {
    return error?.field === field ? { 'aria-invalid': true, 'aria-describedby': 'operation-error' } : {};
  }

  return <form className="card operation-card" onSubmit={submit} aria-label="Array operation lesson">
    <div className="operation-fields">
      <label className="operation-field operation-select">
        Array operation
        <select value={platformEdit ? 'platform' : operation} onChange={(event) => choose(event.target.value as ArrayOperation | 'demo')}>
          {platformEdit && <option value="platform" disabled>Platform edit walkthrough</option>}
          <option value="demo">Understanding arrays</option>
          {Object.entries(arrayOperations).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      {!platformEdit && operation !== 'demo' && <>
        <label className="operation-field operation-values">
          Array values (1–5, comma separated)
          <input value={valuesText} onChange={(event) => { setValuesText(event.target.value); edit(); }} {...fieldError('values')}/>
        </label>
        {needsIndex && <label className="operation-field operation-short">
          Index
          <input value={indexText} inputMode="numeric" onChange={(event) => { setIndexText(event.target.value); edit(); }} {...fieldError('index')}/>
        </label>}
        {needsValue && <label className="operation-field operation-short">
          {operation === 'search' ? 'Search value' : 'New value'}
          <input value={valueText} onChange={(event) => { setValueText(event.target.value); edit(); }} {...fieldError('value')}/>
        </label>}
        {operation === 'sort' && <label className="operation-field operation-order">
          Order
          <select value={order} onChange={(event) => { setOrder(event.target.value as SortOrder); edit(); }}>
            <option value="ascending">Ascending</option>
            <option value="descending">Descending</option>
          </select>
        </label>}
        <button type="submit" className="action build-button">Build walkthrough</button>
      </>}
    </div>
    {!platformEdit && operation !== 'demo' && <>
      <p className="operation-note">{arrayOperations[operation].description}</p>
      {error
        ? <p className="operation-error" id="operation-error" role="alert">{error.message}</p>
        : changed && <p className="operation-pending">Build the walkthrough to apply your changes.</p>}
    </>}
  </form>;
}
