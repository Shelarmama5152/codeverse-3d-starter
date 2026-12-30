import { useState, type FormEvent } from 'react';
import { buildArrayDemo, type ArrayTab } from '../features/arrays-and-strings/arrays';
import {
  buildStringDemo, maxArgumentUnits, maxStringUnits, stringExample, stringMethodNames, stringMethods,
  type StringMethod,
} from '../features/arrays-and-strings/strings';
import { readInteger, type SortAlgorithm, type SortOrder } from '../features/simulation/arrayOperations';
import { platformCapacity } from '../types/simulation';
import type { Demo } from '../features/arrays-and-strings/course';

type InputProps = { apply: (demo: Demo) => void; pause: () => void };
type InputError = { field: string; message: string };

function useDraft(pause: () => void) {
  const [changed, setChanged] = useState(false);
  const [error, setError] = useState<InputError | null>(null);
  return {
    changed, error, setError,
    edit() { pause(); setChanged(true); setError(null); },
    done() { setChanged(false); setError(null); },
    field(name: string) {
      const invalid = error?.field === name;
      return { 'aria-invalid': invalid, 'aria-describedby': invalid ? 'sequence-input-error' : undefined };
    },
  };
}

function InputStatus({ changed, error }: { changed: boolean; error: InputError | null }) {
  if (error) return <p className="operation-error" id="sequence-input-error" role="alert">{error.message}</p>;
  return changed ? <p className="operation-pending" role="status">Build the walkthrough to apply your changes.</p> : null;
}

export const defaultArray = [8, 3, 6, 2, 5];
export const defaultArrayIndex = (values: number[]) => Math.min(2, values.length - 1);
const maxValues = platformCapacity - 1;

export function ArrayInputs({ tab, values, saveValues, apply, pause }: InputProps & {
  tab: ArrayTab; values: number[]; saveValues: (values: number[]) => void;
}) {
  const [arrayText, setArrayText] = useState(values.join(', '));
  const [indexText, setIndexText] = useState(String(defaultArrayIndex(values)));
  const [valueText, setValueText] = useState('42');
  const [algorithm, setAlgorithm] = useState<SortAlgorithm>('bubble');
  const [order, setOrder] = useState<SortOrder>('ascending');
  const draft = useDraft(pause);
  const usesIndex = tab === 'insert' || tab === 'delete';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const entries = arrayText.split(',');
    if (!arrayText.trim() || entries.length > maxValues) {
      return draft.setError({ field: 'array', message: `Enter 1 to ${maxValues} integers separated by commas.` });
    }
    const numbers: number[] = [];
    for (const entry of entries) {
      const number = readInteger(entry);
      if (number === null) return draft.setError({ field: 'array', message: 'Enter whole numbers from −2,147,483,648 to 2,147,483,647.' });
      numbers.push(number);
    }
    const index = usesIndex ? readInteger(indexText) : 0;
    const maxIndex = tab === 'insert' ? numbers.length : numbers.length - 1;
    if (index === null || index < 0 || index > maxIndex) {
      return draft.setError({ field: 'index', message: maxIndex ? `Choose an index from 0 to ${maxIndex}.` : 'Choose index 0.' });
    }
    const value = tab === 'insert' ? readInteger(valueText) : 0;
    if (value === null) return draft.setError({ field: 'value', message: 'Enter a whole number from −2,147,483,648 to 2,147,483,647.' });

    saveValues(numbers);
    apply(buildArrayDemo(tab, { values: numbers, index, value, algorithm, order }));
    draft.done();
  }

  return <form onSubmit={submit} aria-label="Array walkthrough inputs">
    <div className="operation-fields">
      <label className="operation-field operation-values">Array values
        <input value={arrayText} onChange={(event) => { setArrayText(event.target.value); draft.edit(); }}
          aria-describedby={draft.error?.field === 'array' ? 'sequence-input-error' : 'array-input-note'} aria-invalid={draft.error?.field === 'array'}/>
      </label>
      {usesIndex && <label className="operation-field operation-short">Index
        <input value={indexText} inputMode="numeric" onChange={(event) => { setIndexText(event.target.value); draft.edit(); }} {...draft.field('index')}/>
      </label>}
      {tab === 'insert' && <label className="operation-field operation-short">New value
        <input value={valueText} onChange={(event) => { setValueText(event.target.value); draft.edit(); }} {...draft.field('value')}/>
      </label>}
      {tab === 'sort' && <>
        <label className="operation-field operation-values">Algorithm
          <select value={algorithm} onChange={(event) => { setAlgorithm(event.target.value as SortAlgorithm); draft.edit(); }}>
            <option value="bubble">Bubble Sort</option><option value="selection">Selection Sort</option>
          </select>
        </label>
        <label className="operation-field operation-short">Order
          <select value={order} onChange={(event) => { setOrder(event.target.value as SortOrder); draft.edit(); }}>
            <option value="ascending">Ascending</option><option value="descending">Descending</option>
          </select>
        </label>
      </>}
      <button type="submit" className="action build-button">Build walkthrough</button>
    </div>
    <p id="array-input-note" className="operation-note">Use 1–{maxValues} comma-separated Java integers.</p>
    <InputStatus {...draft}/>
  </form>;
}

export function StringInputs({ method, text, saveText, selectMethod, apply, pause }: InputProps & {
  method?: StringMethod; text?: string; saveText: (text: string) => void; selectMethod: (method: StringMethod) => void;
}) {
  const [fields, setFields] = useState(() => ({ method, ...stringExample(method, text), editedSource: false }));
  const draft = useDraft(pause);
  const { source, args, editedSource } = fields;
  const selected = method ? stringMethods[method] : undefined;
  const indexed = method === 'charAt' || method === 'substring';

  if (fields.method !== method) {
    setFields({ method, ...stringExample(method, text), editedSource: false });
    draft.done();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (source.length > maxStringUnits) {
      return draft.setError({ field: 'text', message: `Use at most ${maxStringUnits} UTF-16 units in the input string.` });
    }
    if (!method) {
      saveText(source);
      apply(buildStringDemo(source));
      draft.done();
      return;
    }

    const [first = '', second = ''] = args;
    if (indexed) {
      if (method === 'charAt' && !source.length) {
        return draft.setError({ field: 'text', message: 'Enter at least one character to use charAt().' });
      }
      const start = readInteger(first);
      const limit = method === 'charAt' ? source.length - 1 : source.length;
      if (start === null || start < 0 || start > limit) {
        return draft.setError({ field: '0', message: limit ? `Choose an index from 0 to ${limit}.` : 'Choose index 0.' });
      }
      if (method === 'substring') {
        const end = readInteger(second);
        if (end === null || end < start || end > limit) {
          return draft.setError({ field: '1', message: `Choose an end index from ${start} to ${limit}.` });
        }
      }
    } else {
      const tooLong = args.findIndex((argument) => argument.length > maxArgumentUnits);
      if (tooLong >= 0) return draft.setError({ field: String(tooLong), message: `Use at most ${maxArgumentUnits} UTF-16 units per argument.` });
    }
    saveText(source);
    apply(buildStringDemo(source, method, first, second));
    draft.done();
  }

  return <form onSubmit={submit} aria-label="String walkthrough inputs">
    <div className="operation-fields">
      <label className="operation-field operation-values">String
        <input value={source} onChange={(event) => {
          setFields({ ...fields, source: event.target.value, editedSource: true });
          draft.edit();
        }}
          aria-describedby={draft.error?.field === 'text' ? 'sequence-input-error' : 'string-input-note'} aria-invalid={draft.error?.field === 'text'}/>
      </label>
      {selected && <>
        <label className="operation-field operation-values">Method
          <select value={method} onChange={(event) => {
            if (editedSource && source.length <= maxStringUnits) saveText(source);
            selectMethod(event.target.value as StringMethod);
          }}>
            {stringMethodNames.map((name) => <option key={name} value={name}>{name}()</option>)}
          </select>
        </label>
        {selected.fields?.map((label, index) => <label className={`operation-field ${indexed ? 'operation-short' : 'operation-values'}`} key={label}>
          {label}
          <input value={args[index] ?? ''} inputMode={indexed ? 'numeric' : undefined} {...draft.field(String(index))}
            onChange={(event) => {
              const next = [...args];
              next[index] = event.target.value;
              setFields({ ...fields, args: next });
              draft.edit();
            }}/>
        </label>)}
      </>}
      <button type="submit" className="action build-button">Build walkthrough</button>
    </div>
    <p className="operation-note" id="string-input-note">Use up to {maxStringUnits} UTF-16 units. ␠ marks a space.</p>
    <InputStatus {...draft}/>
  </form>;
}
