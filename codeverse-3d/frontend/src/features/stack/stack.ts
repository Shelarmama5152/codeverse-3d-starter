import type { TopicGuide } from '../arrays-and-strings/course';
import { javaExample, methodLine, overflowMessage, underflowMessage } from './arrayStackJava';

export const stackTitle = 'Stack';
export const defaultStackCapacity = 5;
export const maxStackCapacity = 8;
export const sampleStack = [10, 20, 30, 40] as const;

export const stackTabs = [
  {
    id: 'representation', title: 'Stack Representation', syntax: 'ArrayStack stack = new ArrayStack(capacity);',
    theory: 'A stack follows last in, first out (LIFO). ArrayStack stores its values in a fixed-size int[] array. The variable top holds the index of the newest value.',
    use: 'Think of a pile of plates. Programs use stacks for Undo, method calls, and matching brackets.',
    tip: 'Use a positive capacity. An empty stack starts with top = -1. Its first push uses slot 0.',
    complexity: 'Allocating the array takes O(capacity) time and space. Push, pop, peek, and the size and capacity checks take O(1). Display and search take O(n) in the worst case.',
  },
  {
    id: 'push', title: 'push()', syntax: 'void push(int value)',
    theory: 'Push checks for room, increments top, and stores the value in stack[top].',
    use: 'Save an action for Undo or put a new method call on the call stack.',
    tip: 'A full stack throws IllegalStateException. Its top and values stay the same.',
    complexity: 'O(1). The array already has its full capacity.',
  },
  {
    id: 'pop', title: 'pop()', syntax: 'int pop()',
    theory: 'Pop reads stack[top], decrements top, and returns the value it read.',
    use: 'Take the most recent item, such as the last action to undo.',
    tip: 'The old slot becomes available. An empty stack throws NoSuchElementException.',
    complexity: 'O(1).',
  },
  {
    id: 'peek', title: 'peek()', syntax: 'int peek()',
    theory: 'Peek returns stack[top] and keeps the same top index.',
    use: 'Inspect the newest value before deciding whether to remove it.',
    tip: 'Peek on an empty stack throws NoSuchElementException, just like pop.',
    complexity: 'O(1).',
  },
  {
    id: 'display', title: 'display()', syntax: 'void display()',
    theory: 'Display starts at top and prints each occupied slot down to index 0.',
    use: 'Read the current stack order while debugging or learning.',
    tip: 'Slots above top are available for future pushes. Display only visits occupied slots.',
    complexity: 'O(n) to print n values, using O(1) extra space.',
  },
  {
    id: 'isEmpty', title: 'isEmpty()', syntax: 'boolean isEmpty()',
    theory: 'isEmpty() returns true when top == -1.',
    use: 'Check for an element before reading or removing one.',
    tip: 'Popping the last value moves top from 0 to -1.',
    complexity: 'O(1).',
  },
  {
    id: 'size', title: 'size()', syntax: 'int size()',
    theory: 'size() returns top + 1 because indexes start at 0.',
    use: 'Count the values in the stack or subtract size from capacity to find the available slots.',
    tip: 'When top is 2, slots 0, 1, and 2 are occupied. The size is 3.',
    complexity: 'O(1).',
  },
  {
    id: 'search', title: 'search()', syntax: 'int search(int value)',
    theory: 'Search checks occupied slots from top to bottom. It returns the first match’s 1-based position from the top, or -1 if the value is absent.',
    use: 'Find how far down a value is, including when duplicates exist.',
    tip: 'For a match at array index i, return top - i + 1. The value on top is always at position 1.',
    complexity: 'O(n) in the worst case. A match at the top takes O(1).',
  },
  {
    id: 'isFull', title: 'isFull()', syntax: 'boolean isFull()',
    theory: 'isFull() returns true when top == capacity - 1, the last valid array index.',
    use: 'Check for room before pushing onto a fixed-capacity stack.',
    tip: 'With capacity 5, the stack is full when top reaches index 4.',
    complexity: 'O(1).',
  },
] as const satisfies readonly (TopicGuide & { id: string; title: string; complexity: string; syntax: string })[];

export type StackOperation = typeof stackTabs[number]['id'];

export type StackStep = {
  line: number;
  title: string;
  explanation: string;
  values: readonly number[];
  focus?: number;
  floating?: { value: number; direction: 'in' | 'out' };
  result?: string;
};

type StepVisuals = Pick<StackStep, 'focus' | 'floating' | 'result'>;
export type StackDemo = { sample: string; steps: StackStep[] };

function displayOrder(values: readonly number[]) {
  return `[${[...values].reverse().join(', ')}]`;
}

function exampleCall(operation: StackOperation, input: number) {
  switch (operation) {
    case 'representation':
    case 'display':
      return ['stack.display();'];
    case 'push':
      return ['try {', `    stack.push(${input});`, '    stack.display();',
        '} catch (IllegalStateException ex) {', '    System.out.println(ex.getMessage());', '}'];
    case 'pop':
    case 'peek':
      return ['try {', `    System.out.println(stack.${operation}());`,
        '} catch (java.util.NoSuchElementException ex) {', '    System.out.println(ex.getMessage());', '}'];
    default:
      return [`System.out.println(stack.${operation}(${operation === 'search' ? input : ''}));`];
  }
}

export function buildStackDemo(operation: StackOperation, values: readonly number[], input = 0, capacity = defaultStackCapacity): StackDemo {
  const setup = [`ArrayStack stack = new ArrayStack(${capacity});`, ...values.map((value) => `stack.push(${value});`)];
  const call = exampleCall(operation, input);
  const source = javaExample([...setup, ...call]);
  const main = (line: number) => source.mainOffset + line;
  const usage = (line = 1) => main(setup.length + line);
  const body = (method: Parameters<typeof methodLine>[0], statement: string) =>
    source.implementationOffset + methodLine(method, statement);
  const steps: StackStep[] = [];
  const top = values.length - 1;
  const focus = top < 0 ? undefined : top;
  function add(line: number, title: string, explanation: string, visuals?: StepVisuals, contents = values) {
    steps.push({ line, title, explanation, values: contents, ...visuals });
  }
  add(main(setup.length), 'Start with the stack', top < 0
    ? `The array has ${capacity} slots. The stack is empty, so top = -1.`
    : `The array has ${capacity} slots. top = ${top}, so slots 0 through ${top} hold values.`);

  switch (operation) {
    case 'representation':
      add(body('constructor', 'this.stack'), 'Find the storage array', `The constructor allocates ${capacity} numbered slots, from 0 to ${capacity - 1}.`);
      add(usage(), 'Read from top to bottom', top < 0 ? 'There are no occupied slots. Push a value to use slot 0.'
        : `The newest value is ${values[top]} in slot ${top}. display() reads that slot first.`, { focus, result: displayOrder(values) });
      break;
    case 'push':
      if (values.length === capacity) {
        add(body('push', 'if (isFull())'), 'Check for overflow', `top = ${top} is the last index, so isFull() returns true.`, { focus });
        add(usage(5), 'Stack overflow', 'A push needs an available slot. Pop a value to make room.', { focus, result: overflowMessage });
      } else {
        const next = top + 1;
        add(body('push', 'top++;'), 'Find the next available slot', `Increment top from ${top} to ${next} to select slot ${next}.`,
          { focus: next, floating: { value: input, direction: 'in' } });
        const result = [...values, input];
        add(body('push', 'stack[top] ='), 'Write the new value', `Store ${input} in stack[${next}]. top is now ${next}.`, { focus: next }, result);
        add(usage(3), 'Display the updated stack', `The new value is on top. The size is ${result.length}.`,
          { focus: next, result: displayOrder(result) }, result);
      }
      break;
    case 'pop':
    case 'peek':
      if (top < 0) {
        add(body(operation, 'if (isEmpty())'), 'Check for underflow', 'top = -1, so there is no occupied slot to read.');
        add(usage(4), 'Stack underflow', `Push a value before calling ${operation}().`, { result: underflowMessage });
      } else if (operation === 'peek') {
        add(body('peek', 'return stack[top]'), 'Read the top slot', `stack[${top}] contains ${values[top]}.`, { focus });
        add(usage(2), 'Return the top value', `top stays at ${top}, and the size stays at ${values.length}.`, { focus, result: String(values[top]) });
      } else {
        const result = values.slice(0, -1);
        add(body('pop', 'int value ='), 'Read the old top slot', `Save ${values[top]} from stack[${top}].`, { focus });
        add(body('pop', 'top--;'), 'Move top down one slot', `top changes from ${top} to ${top - 1}. Slot ${top} is now available.`,
          { focus, floating: { value: values[top], direction: 'out' } }, result);
        add(usage(2), 'Return the saved value', top > 0 ? `The new top is slot ${top - 1}.` : 'top = -1 means the stack is now empty.',
          { result: String(values[top]) }, result);
      }
      break;
    case 'display':
      for (let index = top; index >= 0; index--) {
        add(body('display', 'System.out.print(stack[i])'), 'Print the next slot', `Visit slot ${index} and print ${values[index]}.`, { focus: index });
      }
      add(usage(), 'Display the stack', top < 0 ? 'There are no values to print.' : 'The output lists the occupied slots from top to bottom.',
        { result: displayOrder(values) });
      break;
    case 'isEmpty':
      add(body('isEmpty', 'return'), 'Check the top index', `Compare top = ${top} with -1.`, { focus });
      add(usage(), 'Return the empty check', top < 0 ? 'The stack has no elements.' : 'The stack has at least one element.', { result: String(top < 0) });
      break;
    case 'size':
      add(body('size', 'return'), 'Count the occupied slots', `Add 1 to top = ${top} to get ${values.length}.`, { focus });
      add(usage(), 'Return the size', `The stack holds ${values.length} of ${capacity} allowed values.`, { result: String(values.length) });
      break;
    case 'search': {
      let found = -1;
      for (let index = top; index >= 0; index--) {
        add(body('search', 'if (stack[i]'), 'Compare an occupied slot', `Compare ${input} with ${values[index]} in slot ${index}.`, { focus: index });
        if (values[index] === input) {
          found = index;
          break;
        }
      }
      if (found < 0) add(body('search', 'return -1'), 'No match', `${input} was absent, so search() returns -1.`);
      add(usage(), 'Show the search result', found < 0 ? 'There is no matching position.' : `The position from the top is ${top} - ${found} + 1 = ${top - found + 1}.`,
        { focus: found < 0 ? undefined : found, result: String(found < 0 ? -1 : top - found + 1) });
      break;
    }
    case 'isFull': {
      const full = top === capacity - 1;
      add(body('isFull', 'return'), 'Compare top with the last slot', `Compare top = ${top} with capacity - 1 = ${capacity - 1}.`,
        { focus: capacity - 1 });
      add(usage(), 'Return the capacity check', full ? 'Every slot is occupied.' : `${capacity - values.length} slots are available.`,
        { result: String(full) });
      break;
    }
  }
  return { sample: source.sample, steps };
}
