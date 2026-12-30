import { buildArrayLesson, declareArray, formatArray, type SortAlgorithm, type SortOrder } from '../simulation/arrayOperations';
import type { Cell, Demo, DemoStep, LessonTab } from './course';

export const arrayTabs = [
  {
    id: 'create', title: 'Array Representation',
    theory: 'An array stores values of one type in numbered positions called indexes. Its length is fixed when it is created.',
    use: 'Group a known number of values, such as a week of temperatures, and read any value by index.',
    tip: 'The first index is 0. The last is numbers.length - 1.',
  },
  {
    id: 'insert', title: 'Insertion',
    theory: 'To add an element, create a larger array. Copy earlier values to the same indexes and move later values one position to the right in the new array.',
    use: 'Place a new value at a specific position while keeping the other values in order.',
    tip: 'Use index numbers.length to append at the end. The original array keeps its fixed length.',
  },
  {
    id: 'delete', title: 'Deletion',
    theory: 'To remove an element, create a smaller array and copy every value except the one at the selected index.',
    use: 'Remove a value at a known position while keeping the rest in order.',
    tip: 'Skip the selected index even when another index holds the same value.',
  },
  {
    id: 'traverse', title: 'Traversal',
    theory: 'Traversal means visiting each element in order. A loop reads one index on each pass.',
    use: 'Print the values, calculate a total, or check every item.',
    tip: 'Use i < numbers.length so the loop stops before the first invalid index.',
  },
  {
    id: 'sort', title: 'Sorting',
    theory: 'Sorting puts values in order. Bubble Sort swaps out-of-order neighbors. Selection Sort finds the smallest or largest remaining value and moves it into place.',
    use: 'Arrange scores from highest to lowest or group equal values together.',
    tip: 'Try both algorithms on the same values and watch which indexes they compare.',
  },
] as const satisfies readonly LessonTab[];

export type ArrayTab = typeof arrayTabs[number]['id'];
type ArrayInputs = { values: number[]; index: number; value: number; order: SortOrder; algorithm: SortAlgorithm };

function copyWalkthrough(operation: 'insert' | 'delete', { values, index, value }: ArrayInputs): Demo {
  const insert = operation === 'insert';
  const original = values.map((number, id) => ({ id, text: String(number) }));
  const destination = Array<Cell | null>(values.length + (insert ? 1 : -1)).fill(null);
  const steps: DemoStep[] = [{
    line: 1,
    title: 'Start with the original array',
    explanation: `The original array has a fixed length of ${values.length}.`,
    rows: [{ label: 'Original array', cells: original, active: insert ? [] : [index] }],
  }];
  const lines = [
    declareArray(values),
    `int index = ${index};`,
    `int[] result = new int[numbers.length ${insert ? '+' : '-'} 1];`,
    'for (int i = 0; i < numbers.length; i++) {',
    ...(insert ? [
      '    int target = (i < index) ? i : i + 1;',
      '    result[target] = numbers[i];',
      '}',
      `result[index] = ${value};`,
    ] : [
      '    if (i == index) continue;',
      '    int target = (i < index) ? i : i - 1;',
      '    result[target] = numbers[i];',
      '}',
    ]),
    'numbers = result;',
  ];
  function add(line: number, title: string, explanation: string, source?: number, target?: number, result?: string) {
    steps.push({
      line, title, explanation, result,
      rows: [
        { label: 'Original array', cells: original, active: source === undefined ? [] : [source] },
        { label: 'New array', cells: [...destination], active: target === undefined ? [] : [target], emptySlot: '0' },
      ],
    });
  }
  add(3, insert ? 'Allocate a larger array' : 'Allocate a smaller array',
    `Java creates a second array of length ${destination.length}. Each new int slot starts at 0.`);
  original.forEach((cell, source) => {
    if (!insert && source === index) {
      add(5, 'Skip the deleted value', `Leave ${cell.text} at original index ${source} out of the new array.`, source);
      return;
    }
    const target = source < index ? source : source + (insert ? 1 : -1);
    destination[target] = { ...cell, copyFrom: source };
    add(insert ? 6 : 7, source === target ? 'Copy to the same index' : insert ? 'Shift a copy right' : 'Shift a copy left',
      `Copy ${cell.text} from original index ${source} to new index ${target}.`, source, target);
  });
  if (insert) {
    destination[index] = { id: values.length, text: String(value) };
    add(8, 'Insert the new value', `Write ${value} at index ${index} of the new array.`, undefined, index);
  }
  const result = insert ? [...values.slice(0, index), value, ...values.slice(index)] : values.filter((_, i) => i !== index);
  add(lines.length, 'Use the new array', 'The variable numbers now refers to the new array. The original array keeps its length and values.',
    undefined, undefined, formatArray(result));
  return { sample: lines.join('\n'), steps };
}

export function buildArrayDemo(tab: ArrayTab, inputs: ArrayInputs): Demo {
  if (tab === 'insert' || tab === 'delete') return copyWalkthrough(tab, inputs);
  const { sample, steps } = buildArrayLesson(tab, inputs);
  return {
    sample,
    expectedOutput: tab === 'traverse' ? inputs.values.join('\n') : undefined,
    steps: steps.map(({ slots, activeIndices, ...step }) => ({
      ...step,
      rows: [{ cells: slots.map((block) => block && { id: block.id, text: String(block.value) }), active: activeIndices }],
    })),
  };
}
