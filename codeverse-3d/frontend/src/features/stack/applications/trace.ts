import { capacityMessage, javaExample, overflowMessage, underflowMessage } from '../arrayStackJava';

type StackAccess = { kind: 'push' | 'pop' | 'peek'; index: number; value: string };
export type StackSnapshot = { label: string; slots: (string | null)[]; top: number; access?: StackAccess };
export type ApplicationStep = {
  line: number;
  title: string;
  explanation: string;
  stacks: StackSnapshot[];
  output: string;
  active?: number;
  related?: number;
  result?: string;
};

export type ApplicationDemo = {
  sample: string;
  tokens: readonly string[];
  steps: ApplicationStep[];
  failed?: boolean;
};

export function javaText(text: string) {
  return JSON.stringify(text).replace(/[\u007f-\uffff]/g, (unit) =>
    `\\u${unit.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

export function applicationStack<T>(label: string, capacity: number, describe: (value: T) => string = String) {
  if (!Number.isInteger(capacity) || capacity <= 0) throw new Error(capacityMessage);
  const slots = Array<T | undefined>(capacity).fill(undefined);
  let top = -1;
  let access: StackAccess | undefined;

  function readTop() {
    if (top === -1) throw new Error(underflowMessage);
    return slots[top]!;
  }

  return {
    isEmpty: () => top === -1,
    size: () => top + 1,
    push(value: T) {
      if (top === capacity - 1) throw new Error(overflowMessage);
      top++;
      slots[top] = value;
      access = { kind: 'push', index: top, value: describe(value) };
    },
    pop() {
      const value = readTop();
      access = { kind: 'pop', index: top, value: describe(value) };
      slots[top] = undefined;
      top--;
      return value;
    },
    peek() {
      const value = readTop();
      access = { kind: 'peek', index: top, value: describe(value) };
      return value;
    },
    snapshot(): StackSnapshot {
      const snapshot = { label, slots: slots.map((value) => value === undefined ? null : describe(value)), top, access };
      access = undefined;
      return snapshot;
    },
  };
}

export function trace(tokens: readonly string[], stacks: readonly { snapshot: () => StackSnapshot }[], implementation?: readonly string[]) {
  const lines: string[] = [];
  const steps: ApplicationStep[] = [];

  function add(line: number, title: string, explanation: string, output: string,
    details?: Pick<ApplicationStep, 'active' | 'related' | 'result'>) {
    steps.push({ line, title, explanation, stacks: stacks.map((stack) => stack.snapshot()), output, ...details });
  }

  return {
    code: (...source: string[]) => lines.push(...source),
    add,
    demo(failed = false): ApplicationDemo {
      const { sample, mainOffset } = javaExample(lines, implementation);
      return { sample, tokens, failed, steps: steps.map((step) => ({ ...step, line: step.line + mainOffset })) };
    },
  };
}

