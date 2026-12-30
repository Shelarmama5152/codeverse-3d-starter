import { toBlocks, type ArrayBlock, type ArrayLesson, type TraceStep } from '../../types/simulation';

export const arrayOperations = {
  create: { label: 'Create and initialize', description: 'Allocate a fixed-length int array, then assign a value to each slot.' },
  update: { label: 'Access and update an element', description: 'Read and replace the value at a zero-based index.' },
  traverse: { label: 'Traverse', description: 'Visit each element in order with a loop.' },
  search: { label: 'Linear search', description: 'Check one element at a time and stop at the first match.' },
  insert: { label: 'Insert at an index', description: 'Java arrays have a fixed length. To insert a value, create a larger array and copy the existing values around the new slot.' },
  delete: { label: 'Delete from an index', description: 'Java arrays have a fixed length. To remove a value, create a smaller array and copy every value except the one at that index.' },
  reverse: { label: 'Reverse', description: 'Java arrays have no built-in reverse method. Swap pairs of values from the outside in.' },
  sort: { label: 'Sort ascending or descending', description: 'Java provides Arrays.sort() for ascending order. This walkthrough uses bubble sort, which compares and swaps neighbors in either order.' },
  stats: { label: 'Find sum, minimum, and maximum', description: 'Visit the array once to add its values and track the smallest and largest.' },
};

export type ArrayOperation = keyof typeof arrayOperations;
export type SortOrder = 'ascending' | 'descending';
export type SortAlgorithm = 'bubble' | 'selection';
type OperationInputs = {
  values: number[];
  index: number;
  value: number;
  order: SortOrder;
  algorithm?: SortAlgorithm;
};

export function readInteger(text: string) {
  if (!/^[+-]?\d+$/.test(text.trim())) return null;
  const value = Number(text);
  return value >= -2147483648 && value <= 2147483647 ? value || 0 : null;
}

export function formatArray(values: number[]) {
  return `[${values.join(', ')}]`;
}

export function declareArray(values: number[]) {
  return `int[] numbers = {${values.join(', ')}};`;
}

function createTrace(lines: string[]) {
  const steps: TraceStep[] = [];
  const lesson: ArrayLesson = { sampleLabel: 'Java excerpt', sample: lines.join('\n'), steps };
  function addSlots(
    line: number,
    title: string,
    explanation: string,
    slots: (ArrayBlock | null)[],
    activeIndices: number[] = [],
    details?: Pick<TraceStep, 'result' | 'logical'>,
  ) {
    steps.push({ line, title, explanation, slots: [...slots], activeIndices, ...details });
  }
  function add(
    line: number,
    title: string,
    explanation: string,
    values: number[],
    activeIndices?: number[],
    details?: Pick<TraceStep, 'result'>,
  ) {
    addSlots(line, title, explanation, toBlocks(values), activeIndices, details);
  }
  return { lesson, add, addSlots };
}

function initialize(values: number[]) {
  const { lesson, add } = createTrace([
    `int[] numbers = new int[${values.length}];`,
    ...values.map((value, index) => `numbers[${index}] = ${value};`),
  ]);
  const numbers = values.map(() => 0);
  add(1, 'Allocate the array', `Java creates ${values.length} integer slots. Every slot starts at 0.`, numbers);
  values.forEach((value, index) => {
    numbers[index] = value;
    const last = index === values.length - 1;
    add(index + 2, last ? 'Finish initializing' : 'Initialize a slot',
      `Store ${value} at index ${index}.${last ? ' Every slot now has its starting value.' : ''}`,
      numbers, [index], last ? { result: formatArray(numbers) } : undefined);
  });
  return lesson;
}

function accessAndUpdate(values: number[], index: number, value: number) {
  const { lesson, add } = createTrace([
    declareArray(values),
    `int index = ${index};`,
    'int previous = numbers[index];',
    `numbers[index] = ${value};`,
  ]);
  add(1, 'Start with these values', 'Each value is stored at an index, starting at 0.', values);
  add(3, 'Read the current value', `At index ${index}, the current value is ${values[index]}.`, values, [index]);
  const numbers = [...values];
  numbers[index] = value;
  add(4, 'Update that slot', `Store ${value} at index ${index}. All other slots keep their values.`,
    numbers, [index], { result: formatArray(numbers) });
  return lesson;
}

function traverse(values: number[]) {
  const { lesson, add } = createTrace([
    declareArray(values),
    'for (int i = 0; i < numbers.length; i++) {',
    '    System.out.println(numbers[i]);',
    '}',
  ]);
  add(2, 'Start at index 0', 'The loop advances one index at a time until it reaches the end.', values);
  values.forEach((value, index) => {
    const last = index === values.length - 1;
    add(3, last ? 'Visit the last slot' : 'Visit a slot',
      `Read ${value} at index ${index}.${last ? ' The loop has visited every slot in order.' : ''}`,
      values, [index], last ? { result: formatArray(values) } : undefined);
  });
  return lesson;
}

function linearSearch(values: number[], target: number) {
  const { lesson, add } = createTrace([
    declareArray(values),
    `int target = ${target};`,
    'int foundIndex = -1;',
    'for (int i = 0; i < numbers.length; i++) {',
    '    if (numbers[i] == target) {',
    '        foundIndex = i;',
    '        break;',
    '    }',
    '}',
    'System.out.println(foundIndex);',
  ]);
  add(3, 'Start the search', `Look for ${target}. A result of -1 means no match has been found.`, values);
  const foundIndex = values.findIndex((value, index) => {
    const matches = value === target;
    add(5, 'Compare with the target',
      matches ? `The value at index ${index} is ${target}. It matches.` : `Index ${index} holds ${value}. Keep looking for ${target}.`,
      values, [index]);
    return matches;
  });
  if (foundIndex >= 0) {
    add(6, 'Record the matching index', `Save index ${foundIndex}. The break exits the loop after this first match.`,
      values, [foundIndex]);
  }
  add(10, foundIndex >= 0 ? 'First match found' : 'Search finished',
    foundIndex >= 0 ? `The first occurrence of ${target} is at index ${foundIndex}.` : `The loop checked every slot and found no occurrence of ${target}.`,
    values, foundIndex >= 0 ? [foundIndex] : [], { result: foundIndex >= 0 ? `Index ${foundIndex}` : 'Not found (-1)' });
  return lesson;
}

function insert(values: number[], index: number, value: number) {
  const { lesson, addSlots } = createTrace([
    declareArray(values),
    `int index = ${index};`,
    'int[] result = new int[numbers.length + 1];',
    'for (int i = 0; i < index; i++) {',
    '    result[i] = numbers[i];',
    '}',
    'for (int i = numbers.length - 1; i >= index; i--) {',
    '    result[i + 1] = numbers[i];',
    '}',
    `result[index] = ${value};`,
    'numbers = result;',
  ]);
  const logical = { logical: true };
  const slots: (ArrayBlock | null)[] = toBlocks(values);
  addSlots(1, 'Start with the original array', `We want to insert ${value} at index ${index}. This array has a fixed length of ${values.length}.`, slots);
  slots.push(null);
  addSlots(3, 'Allocate a larger array', `Java creates a new array of length ${slots.length}, initialized to zero. The platform shows where we will place the original values and the new value.`, slots, [], logical);
  if (index > 0) {
    const prefix = values.slice(0, index).map((_, i) => i);
    addSlots(5, 'Copy the values before the insertion', 'These values go to the same indexes in the new array.', slots, prefix, logical);
  }
  for (let i = values.length - 1; i >= index; i--) {
    slots[i + 1] = slots[i];
    slots[i] = null;
    addSlots(8, 'Shift a value right', `Copy ${values[i]} from original index ${i} to index ${i + 1} in the new array.`, slots, [i + 1], logical);
  }
  slots[index] = { id: values.length, value };
  addSlots(10, 'Insert the new value', `Write ${value} at index ${index} of the new array.`, slots, [index], logical);
  const result = slots.flatMap((block) => block ? [block.value] : []);
  addSlots(11, 'Use the new array', `The variable numbers now refers to the larger array, with ${value} at index ${index}.`,
    slots, [index], { result: formatArray(result) });
  return lesson;
}

function remove(values: number[], index: number) {
  const { lesson, addSlots } = createTrace([
    declareArray(values),
    `int index = ${index};`,
    'int[] result = new int[numbers.length - 1];',
    'int next = 0;',
    'for (int i = 0; i < numbers.length; i++) {',
    '    if (i == index) continue;',
    '    result[next] = numbers[i];',
    '    next++;',
    '}',
    'numbers = result;',
  ]);
  const logical = { logical: true };
  const slots: (ArrayBlock | null)[] = toBlocks(values);
  addSlots(1, 'Start with the original array', `We want to remove ${values[index]} at index ${index}. This array has a fixed length of ${values.length}.`,
    slots, [index]);
  addSlots(3, 'Allocate a smaller array', `Java creates a new array of length ${values.length - 1}. The platform shows which values will go into the new array.`,
    slots, [], logical);
  let next = 0;
  values.forEach((value, i) => {
    if (i === index) {
      slots[i] = null;
      addSlots(6, 'Skip the deleted value', `Leave out ${value} from original index ${i}. The loop continues without copying this value.`,
        slots, [i], logical);
      return;
    }
    if (next !== i) {
      slots[next] = slots[i];
      slots[i] = null;
      addSlots(7, 'Shift a value left', `Copy ${value} from original index ${i} to index ${next} in the new array.`, slots, [next], logical);
    } else if (i === index - 1) {
      const prefix = values.slice(0, index).map((_, before) => before);
      addSlots(7, 'Copy the values before the deletion', 'These values go to the same indexes in the new array.', slots, prefix, logical);
    }
    next++;
  });
  slots.pop();
  const result = slots.flatMap((block) => block ? [block.value] : []);
  addSlots(10, 'Use the new array', `The variable numbers now refers to the smaller array. The value at original index ${index} was left out.`,
    slots, [], { result: formatArray(result) });
  return lesson;
}

function reverse(values: number[]) {
  const { lesson, add } = createTrace([
    declareArray(values),
    'int left = 0, right = numbers.length - 1;',
    'while (left < right) {',
    '    int temp = numbers[left];',
    '    numbers[left] = numbers[right];',
    '    numbers[right] = temp;',
    '    left++;',
    '    right--;',
    '}',
    'System.out.println(java.util.Arrays.toString(numbers));',
  ]);
  const numbers = [...values];
  add(2, 'Start at both ends', 'Use one index for each end of the array and move both toward the middle.', numbers);
  let left = 0;
  let right = numbers.length - 1;
  while (left < right) {
    const temp = numbers[left];
    add(4, 'Save the left value', `Keep ${temp} in a temporary variable so it can move to index ${right}.`,
      numbers, [left, right]);
    numbers[left] = numbers[right];
    numbers[right] = temp;
    add(6, 'Swap the two values', `Put ${numbers[left]} at index ${left} and the saved value ${temp} at index ${right}.`,
      numbers, [left, right]);
    left++;
    right--;
  }
  add(10, 'Array reversed',
    values.length === 1 ? 'A one-element array already reads the same from both ends.' : 'The same slots now hold the values in the opposite order.',
    numbers, [], { result: formatArray(numbers) });
  return lesson;
}

function bubbleSort(values: number[], order: SortOrder) {
  const ascending = order === 'ascending';
  const comparison = ascending ? '>' : '<';
  const { lesson, addSlots } = createTrace([
    declareArray(values),
    'for (int end = numbers.length - 1; end > 0; end--) {',
    '    for (int i = 0; i < end; i++) {',
    `        if (numbers[i] ${comparison} numbers[i + 1]) {`,
    '            int temp = numbers[i];',
    '            numbers[i] = numbers[i + 1];',
    '            numbers[i + 1] = temp;',
    '        }',
    '    }',
    '}',
    'System.out.println(java.util.Arrays.toString(numbers));',
  ]);
  const numbers = toBlocks(values);
  addSlots(2, 'Start bubble sort', `Use ${order} order. Each pass compares neighbors and moves the ${ascending ? 'largest' : 'smallest'} remaining value to the end of that pass.`, numbers);
  for (let end = numbers.length - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) {
      const left = numbers[i];
      const right = numbers[i + 1];
      const swap = ascending ? left.value > right.value : left.value < right.value;
      const pair = [i, i + 1];
      addSlots(4, 'Compare neighboring values',
        `Compare ${left.value} at index ${i} with ${right.value} at index ${i + 1}. ${swap ? 'This pair needs to swap.' : 'This pair is already in order.'}`,
        numbers, pair);
      if (swap) {
        numbers[i] = right;
        numbers[i + 1] = left;
        addSlots(7, 'Swap the neighbors', `Move ${right.value} to index ${i} and ${left.value} to index ${i + 1}.`,
          numbers, pair);
      }
    }
  }
  addSlots(11, 'Array sorted', `The values are in ${order} order, from ${ascending ? 'smallest to largest' : 'largest to smallest'}.`,
    numbers, [], { result: formatArray(numbers.map(({ value }) => value)) });
  return lesson;
}

function selectionSort(values: number[], order: SortOrder) {
  const ascending = order === 'ascending';
  const { lesson, addSlots } = createTrace([
    declareArray(values),
    'for (int start = 0; start < numbers.length - 1; start++) {',
    '    int best = start;',
    '    for (int i = start + 1; i < numbers.length; i++) {',
    `        if (numbers[i] ${ascending ? '<' : '>'} numbers[best]) best = i;`,
    '    }',
    '    if (best != start) {',
    '        int temp = numbers[start];',
    '        numbers[start] = numbers[best];',
    '        numbers[best] = temp;',
    '    }',
    '}',
    'System.out.println(java.util.Arrays.toString(numbers));',
  ]);
  const numbers = toBlocks(values);
  const preference = ascending ? 'smallest' : 'largest';
  addSlots(2, 'Start selection sort', `Find the ${preference} remaining value and place it at the start of the unsorted part.`, numbers);
  for (let start = 0; start < numbers.length - 1; start++) {
    let best = start;
    addSlots(3, 'Choose a starting candidate', `Begin with ${numbers[best].value} at index ${best}.`, numbers, [best]);
    for (let i = start + 1; i < numbers.length; i++) {
      const current = numbers[i].value;
      const candidate = numbers[best].value;
      const better = ascending ? current < candidate : current > candidate;
      addSlots(5, 'Compare with the candidate',
        `Compare ${current} at index ${i} with ${candidate} at index ${best}. ${better ? 'Keep the new candidate.' : 'Keep the current candidate.'}`,
        numbers, [best, i]);
      if (better) best = i;
    }
    if (best !== start) {
      const selected = numbers[best];
      numbers[best] = numbers[start];
      numbers[start] = selected;
      addSlots(10, 'Swap into the sorted part', `Move ${selected.value} from index ${best} to index ${start}.`, numbers, [start, best]);
    } else {
      addSlots(7, 'Keep the value in place', `Index ${start} already holds the ${preference} remaining value.`, numbers, [start]);
    }
  }
  addSlots(13, 'Array sorted', `The values are in ${order} order.`, numbers, [], { result: formatArray(numbers.map(({ value }) => value)) });
  return lesson;
}

function statistics(values: number[]) {
  const { lesson, add } = createTrace([
    declareArray(values),
    'long sum = 0;',
    'int min = numbers[0], max = numbers[0];',
    'for (int value : numbers) {',
    '    sum += value;',
    '    if (value < min) min = value;',
    '    if (value > max) max = value;',
    '}',
    'System.out.println(sum + ", " + min + ", " + max);',
  ]);
  let sum = 0;
  let min = values[0];
  let max = values[0];
  add(3, 'Set the starting totals', `Start the sum at 0 and use the first value, ${min}, as the minimum and maximum so far. The sum uses a long to hold totals beyond the int range.`,
    values, [0]);
  values.forEach((value, index) => {
    sum += value;
    add(5, 'Add the current value', `Add ${value} from index ${index}. The running sum is ${sum}.`, values, [index]);
    if (value < min) {
      min = value;
      add(6, 'New minimum', `${value} is the smallest value seen so far.`, values, [index]);
    }
    if (value > max) {
      max = value;
      add(7, 'New maximum', `${value} is the largest value seen so far.`, values, [index]);
    }
  });
  add(9, 'Sum, minimum, and maximum', 'After one pass, we have the total, the smallest value, and the largest value.',
    values, [], { result: `Sum ${sum} · Min ${min} · Max ${max}` });
  return lesson;
}

export function buildArrayLesson(operation: ArrayOperation, { values, index, value, order, algorithm }: OperationInputs): ArrayLesson {
  switch (operation) {
    case 'create': return initialize(values);
    case 'update': return accessAndUpdate(values, index, value);
    case 'traverse': return traverse(values);
    case 'search': return linearSearch(values, value);
    case 'insert': return insert(values, index, value);
    case 'delete': return remove(values, index);
    case 'reverse': return reverse(values);
    case 'sort': return algorithm === 'selection' ? selectionSort(values, order) : bubbleSort(values, order);
    case 'stats': return statistics(values);
  }
}
