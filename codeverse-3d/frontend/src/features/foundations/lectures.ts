export const lectures = [
  {
    id: 'big-o',
    title: 'Understanding Big O',
    visual: 'Compare growth rates',
    intro: 'See how the amount of work changes as the input grows.',
    theory: 'Big O describes how work grows with input size n. Count an action, such as a loop iteration, and compare counts as n grows. Ignore fixed factors and lower-order terms.',
    recap: 'Constant work stays flat, logarithmic work grows slowly, linear work grows with n, and quadratic work grows with n².',
    keywords: 'java foundations complexity constant logarithmic linear quadratic loops input size performance',
    input: { label: 'Input size n', min: 1, max: 32, initial: 32 },
  },
  {
    id: 'memory-and-references',
    title: 'Memory and References in Java',
    visual: 'Trace variables and objects',
    intro: 'Follow a Java reference from a local variable to an object.',
    theory: 'Each method call gets a stack frame for its local variables. A primitive variable holds a value. A reference variable can refer to an object on the heap or hold null. Assigning a reference or passing it to a method copies the reference. Java uses references and exposes no pointer arithmetic.',
    recap: 'Several variables can refer to the same object. Changing that object is visible through each reference. Changing one variable to null leaves the others pointing at the object.',
    keywords: 'java foundations stack frame heap object reference pointer local variable primitive alias null',
    input: null,
  },
  {
    id: 'recursion',
    title: 'Recursion',
    visual: 'Follow the call stack',
    intro: 'Watch factorial calls build up, reach a base case, and return.',
    theory: 'A recursive method calls itself with a smaller problem. A base case returns directly so the calls stop. Factorial multiplies n by the result of factorial(n − 1), and factorial(0) and factorial(1) both equal 1.',
    recap: 'Each call has its own frame and argument. The base case returns first. Waiting calls use each returned value to finish, unwinding the stack one frame at a time.',
    keywords: 'java foundations factorial base case recursive call stack unwind return',
    input: { label: 'Factorial argument n', min: 0, max: 5, initial: 4 },
  },
] as const;

export type Lecture = typeof lectures[number];
export type LectureId = Lecture['id'];

export const growthRates = [
  { label: 'Constant', notation: 'O(1)', color: '#6658b7' },
  { label: 'Logarithmic', notation: 'O(log n)', color: '#397f9a' },
  { label: 'Linear', notation: 'O(n)', color: '#367b68' },
  { label: 'Quadratic', notation: 'O(n²)', color: '#ab5648' },
] as const;

type Step = { line: number; title: string; explanation: string };
export type GrowthStep = Step & { kind: 'growth'; counts: number[]; focus?: number };
export type MemoryVariable = { name: string; value: number | 'Box #1' | 'null' };
export type MemoryFrame = { method: string; variables: MemoryVariable[] };
export type MemoryStep = Step & {
  kind: 'memory';
  frames: MemoryFrame[];
  object?: { value: number; eligible: boolean };
};
export type RecursionStep = Step & {
  kind: 'recursion';
  calls: number[];
  baseCase?: boolean;
  returned?: { argument: number; value: number };
  answer?: number;
};
export type LectureStep = GrowthStep | MemoryStep | RecursionStep;
type Walkthrough = { sample: string; steps: LectureStep[] };

const growthSample = [
  'static int[] countWork(int n) {',
  '    int constant = 1;',
  '    int log = 0;',
  '    for (int size = n; size > 0; size /= 2) log++;',
  '    int linear = 0;',
  '    for (int i = 0; i < n; i++) linear++;',
  '    int quadratic = 0;',
  '    for (int i = 0; i < n; i++) {',
  '        for (int j = 0; j < n; j++) quadratic++;',
  '    }',
  '    return new int[] {constant, log, linear, quadratic};',
  '}',
].join('\n');

export function growthCounts(n: number) {
  return [1, Math.floor(Math.log2(n)) + 1, n, n * n];
}

function growthWalkthrough(n: number): Walkthrough {
  const counts = growthCounts(n);
  const snapshot = { kind: 'growth' as const, counts };
  return { sample: growthSample, steps: [
    { ...snapshot, line: 1, title: 'Start with the same input', explanation: `All four patterns use n = ${n}. The model counts one unit for a single action or for each time a loop body runs.` },
    { ...snapshot, line: 2, focus: 0, title: 'Constant work', explanation: 'A single action counts as one step, even if you increase n.' },
    { ...snapshot, line: 4, focus: 1, title: 'Logarithmic work', explanation: `Halve the size with integer division until it reaches zero. Starting at ${n} takes ${counts[1]} steps.` },
    { ...snapshot, line: 6, focus: 2, title: 'Linear work', explanation: `One loop does one unit of work for each input position, for ${counts[2]} steps.` },
    { ...snapshot, line: 9, focus: 3, title: 'Quadratic work', explanation: `The inner loop runs ${n} times for each outer iteration. That gives ${n} × ${n} = ${counts[3]} steps.` },
    { ...snapshot, line: 11, title: 'Compare the counts', explanation: 'Try a larger input. One count stays the same, halving adds steps slowly, and the nested loops grow fastest.' },
  ] };
}

const memorySample = [
  'class MemoryDemo {',
  '    static class Box {',
  '        int value;',
  '        Box(int value) { this.value = value; }',
  '    }',
  '',
  '    static void change(Box box) {',
  '        box.value = 9;',
  '    }',
  '',
  '    static void demo() {',
  '        int count = 1;',
  '        Box first = new Box(7);',
  '        Box alias = first;',
  '        change(alias);',
  '        alias = null;',
  '    }',
  '}',
].join('\n');

const count: MemoryVariable = { name: 'count', value: 1 };
const first: MemoryVariable = { name: 'first', value: 'Box #1' };
const alias: MemoryVariable = { name: 'alias', value: 'Box #1' };
const demoFrame = (...variables: MemoryVariable[]): MemoryFrame => ({ method: 'demo()', variables });
const changeFrame: MemoryFrame = { method: 'change()', variables: [{ name: 'box', value: 'Box #1' }] };
const newBox = { value: 7, eligible: false };
const changedBox = { value: 9, eligible: false };
const memorySteps: MemoryStep[] = [
  { kind: 'memory', line: 11, title: 'A method gets a frame', explanation: 'Calling demo() creates a stack frame that can hold its local variables.', frames: [demoFrame()] },
  { kind: 'memory', line: 12, title: 'Store a primitive', explanation: 'The local variable count holds the primitive int value 1.', frames: [demoFrame(count)] },
  { kind: 'memory', line: 13, title: 'Create a heap object', explanation: 'The new Box starts with value 7. The local variable first holds a reference to that Box.', frames: [demoFrame(count, first)], object: newBox },
  { kind: 'memory', line: 14, title: 'Copy a reference', explanation: 'Assigning first to alias gives both variables a reference to the same Box.', frames: [demoFrame(count, first, alias)], object: newBox },
  { kind: 'memory', line: 15, title: 'Pass the reference to a method', explanation: 'The change() call adds a new frame. Its parameter box receives a copy of the same reference.', frames: [demoFrame(count, first, alias), changeFrame], object: newBox },
  { kind: 'memory', line: 8, title: 'Change the shared object', explanation: 'The assignment changes the Box field to 9. The references in both frames still point to the same object.', frames: [demoFrame(count, first, alias), changeFrame], object: changedBox },
  { kind: 'memory', line: 9, title: 'Return from change()', explanation: 'The change() frame and its local parameter are removed. The Box still has value 9, and demo() continues.', frames: [demoFrame(count, first, alias)], object: changedBox },
  { kind: 'memory', line: 16, title: 'Set one reference to null', explanation: 'alias now refers to no object. first still refers to the Box, whose value is still 9.', frames: [demoFrame(count, first, { name: 'alias', value: 'null' })], object: changedBox },
  { kind: 'memory', line: 17, title: 'Return from demo()', explanation: 'When demo() ends, its locals disappear. The Box is now unreachable in this example and eligible for garbage collection.', frames: [], object: { value: 9, eligible: true } },
];

function recursionWalkthrough(n: number): Walkthrough {
  const sample = [
    'static int demo() {',
    `    return factorial(${n});`,
    '}',
    '',
    'static int factorial(int n) {',
    '    if (n <= 1) return 1;',
    '    return n * factorial(n - 1);',
    '}',
  ].join('\n');
  const calls = [n];
  const steps: RecursionStep[] = [
    { kind: 'recursion', line: 2, title: 'Start a factorial call', explanation: `The caller asks for factorial(${n}). The visualization shows the factorial frames as they appear.`, calls: [] },
    { kind: 'recursion', line: 5, title: `Enter factorial(${n})`, explanation: `Push a frame with its own argument n = ${n}.`, calls: [...calls] },
  ];
  const base = Math.min(n, 1);
  for (let argument = n - 1; argument >= base; argument--) {
    calls.push(argument);
    steps.push({
      kind: 'recursion', line: 7, title: `Call factorial(${argument})`,
      explanation: `factorial(${argument + 1}) waits for its smaller call. Push factorial(${argument}) on top.`,
      calls: [...calls],
    });
  }
  steps.push({
    kind: 'recursion', line: 6, title: 'Reach the base case',
    explanation: `The argument is ${base}, so n <= 1 is true. This call returns 1 directly.`,
    calls: [...calls], baseCase: true,
  });
  let value = 1;
  for (let argument = base; argument <= n; argument++) {
    const previous = value;
    if (argument > 1) value *= argument;
    calls.pop();
    steps.push({
      kind: 'recursion', line: argument <= 1 ? 6 : 7, title: `Return ${value} and remove the frame`,
      explanation: argument <= 1
        ? `factorial(${argument}) returns 1 to its caller and leaves the stack.`
        : `factorial(${argument}) uses the previous return and computes ${argument} × ${previous} = ${value}.`,
      calls: [...calls], returned: { argument, value },
    });
  }
  steps.push({
    kind: 'recursion', line: 2, title: 'The caller has the answer',
    explanation: `The factorial frames are gone. The caller receives ${value}.`,
    calls: [], returned: { argument: n, value }, answer: value,
  });
  return { sample, steps };
}

export function buildWalkthrough(id: LectureId, input: number): Walkthrough {
  switch (id) {
    case 'big-o': return growthWalkthrough(input);
    case 'memory-and-references': return { sample: memorySample, steps: memorySteps };
    case 'recursion': return recursionWalkthrough(input);
  }
}
