import { readInteger } from '../../simulation/arrayOperations';
import { charArrayStackJava, textArrayStackJava } from '../arrayStackJava';
import { convertInfix, evaluateExpression } from './expressions';
import type { Application } from './topics';
import { applicationStack, javaText, trace } from './trace';

const openings = '([{';
const closings = ')]}';

function balance(raw: string) {
  const tokens = [...raw.replace(/\s/g, '')];
  if (tokens.length > 24) throw new Error('Use at most 24 brackets.');
  if (tokens.some((token) => !(openings + closings).includes(token))) {
    throw new Error('Use only brackets and spaces. Supported pairs are (), {}, and [].');
  }
  const stack = applicationStack<{ bracket: string; index: number }>('Open brackets', Math.max(1, tokens.length), ({ bracket }) => bracket);
  const run = trace(tokens, [stack], charArrayStackJava);
  const code = run.code;
  const start = code(`String input = ${javaText(tokens.join(''))};`,
    'ArrayStack stack = new ArrayStack(Math.max(1, input.length()));');
  code('boolean matches = true;');
  const scan = code('for (char bracket : input.toCharArray()) {');
  const push = code('    if ("([{".indexOf(bracket) >= 0) {', '        stack.push(bracket);');
  const compare = code('        continue;', '    }', '    char expected = "([{".charAt(")]}".indexOf(bracket));',
    '    if (stack.isEmpty() || stack.peek() != expected) {');
  const mismatch = code('        matches = false;');
  const pop = code('        break;', '    }', '    stack.pop();');
  const print = code('}', 'boolean balanced = matches && stack.isEmpty();',
    'System.out.println(balanced ? "Balanced" : "Unbalanced");');

  function add(line: number, title: string, explanation: string, pairs: string[], active?: number, related?: number, result?: string) {
    run.add(line, title, explanation, pairs.join(' '), { active, related, result });
  }
  const pairs: string[] = [];
  add(start, 'Start with no open brackets', 'Scan left to right. Keep opening brackets until their closing partners arrive.', pairs);
  for (const [index, bracket] of tokens.entries()) {
    add(scan, 'Read the next bracket', `Scan ${bracket}.`, pairs, index);
    if (openings.includes(bracket)) {
      stack.push({ bracket, index });
      add(push, 'Save an opening bracket', `Push ${bracket} and wait for its closing partner.`, pairs, index);
      continue;
    }
    const previous = stack.isEmpty() ? undefined : stack.peek();
    add(compare, 'Check the top bracket', previous ? `Peek at ${previous.bracket} and compare it with ${bracket}.`
      : `${bracket} has no opening bracket to match.`, pairs, index, previous?.index);
    const expects = previous && closings[openings.indexOf(previous.bracket)];
    if (!previous || bracket !== expects) {
      add(mismatch, 'Bracket mismatch', previous ? `The top bracket ${previous.bracket} needs ${expects}, but the input has ${bracket}.`
        : `${bracket} appears before any matching opening bracket.`, pairs, index, previous?.index, 'Unbalanced');
      return run.demo();
    }
    stack.pop();
    pairs.push(previous.bracket + bracket);
    add(pop, 'Match and pop the pair', `${previous.bracket} and ${bracket} match. Pop the opening bracket.`, pairs, index, previous.index);
  }
  const balanced = stack.isEmpty();
  add(print, 'Check for brackets left open', balanced ? 'Every opening bracket has a match.' : 'The stack still holds opening brackets without closing partners.',
    pairs, undefined, undefined, balanced ? 'Balanced' : 'Unbalanced');
  return run.demo();
}

function reverseString(raw: string) {
  const tokens = [...raw];
  if (tokens.length > 20) throw new Error('Use at most 20 Unicode code points.');
  const values = applicationStack<number>('Characters', Math.max(1, tokens.length), (value) => String.fromCodePoint(value));
  const reversed: string[] = [];
  const run = trace(tokens, [values]);
  const code = run.code;
  const start = code(`String text = ${javaText(raw)};`,
    'int[] characters = text.codePoints().toArray();',
    'ArrayStack stack = new ArrayStack(Math.max(1, characters.length));');
  const push = code('for (int character : characters) {', '    stack.push(character);');
  const pop = code('}', 'StringBuilder reversed = new StringBuilder();',
    'while (!stack.isEmpty()) {', '    reversed.appendCodePoint(stack.pop());');
  const print = code('}', 'System.out.println(reversed);');
  function add(line: number, title: string, explanation: string, active?: number, result?: string) {
    run.add(line, title, explanation, reversed.join(''), { active, result });
  }
  add(start, 'Start at the beginning of the string', 'Read one Unicode code point at a time.');
  tokens.forEach((token, index) => {
    values.push(token.codePointAt(0)!);
    add(push, 'Push the next character', `Put ${JSON.stringify(token)} on top.`, index);
  });
  for (let i = tokens.length - 1; i >= 0; i--) {
    const removed = String.fromCodePoint(values.pop());
    reversed.push(removed);
    add(pop, 'Pop into the output', `Append ${JSON.stringify(removed)} to the reversed text.`, i);
  }
  add(print, 'Reversed string', 'Popping returns the code points in the opposite order.', undefined, reversed.join(''));
  return run.demo();
}

function greaterElements(raw: string) {
  const entries = raw.split(',');
  if (entries.length > 12) throw new Error('Enter at most 12 comma-separated Java integers.');
  const numbers = entries.map((entry, index) => {
    const value = readInteger(entry);
    if (value === null) throw new Error(`Entry ${index + 1} must be a whole number in the Java int range.`);
    return value;
  });
  const indexes = applicationStack<number>('Pending indexes', numbers.length);
  const result: (number | null)[] = numbers.map(() => null);
  const run = trace(numbers.map(String), [indexes]);
  const code = run.code;
  const start = code(`int[] items = {${numbers.join(', ')}};`,
    'int[] next = new int[items.length];', 'java.util.Arrays.fill(next, -1);',
    'ArrayStack pending = new ArrayStack(items.length);');
  const compare = code('for (int i = 0; i < items.length; i++) {',
    '    while (!pending.isEmpty() && items[i] > items[pending.peek()]) {');
  const pop = code('        next[pending.pop()] = items[i];');
  const push = code('    }', '    pending.push(i);');
  const print = code('}', 'System.out.println(java.util.Arrays.toString(next));');
  function add(line: number, title: string, explanation: string, active?: number, related?: number, final?: string) {
    run.add(line, title, explanation,
      `[${result.map((value) => value ?? '—').join(', ')}]`, { active, related, result: final });
  }
  add(start, 'Start with every answer pending', 'The stack stores original array indexes. Each answer starts at -1, shown here as — while it is pending.');
  numbers.forEach((number, index) => {
    while (!indexes.isEmpty()) {
      const previous = indexes.peek();
      const greater = number > numbers[previous];
      add(compare, 'Compare with the stack top',
        `Compare ${number} with ${numbers[previous]} at index ${previous}. ${greater ? 'The current value is greater.' : 'The earlier value is still waiting for a greater one.'}`, index, previous);
      if (!greater) break;
      result[indexes.pop()] = number;
      add(pop, 'Record the answer and pop', `${number} is the first greater value to the right of index ${previous}.`, index, previous);
    }
    indexes.push(index);
    add(push, 'Push the current index', `Index ${index} is now waiting for a greater value.`, index);
  });
  result.forEach((value, index) => { if (value === null) result[index] = -1; });
  add(print, 'Read the completed answers', 'The remaining answers keep their starting value of -1. Each result is listed at its original index.',
    undefined, undefined, `[${result.join(', ')}]`);
  return run.demo();
}

export function buildApplication(id: Exclude<Application, 'undo-redo'>, raw: string) {
  if (raw.length > 512) throw new Error('Use a shorter input for the walkthrough.');
  switch (id) {
    case 'infix-postfix': return convertInfix(raw, false);
    case 'infix-prefix': return convertInfix(raw, true);
    case 'postfix-evaluation': return evaluateExpression(raw, false);
    case 'prefix-evaluation': return evaluateExpression(raw, true);
    case 'balanced-parentheses': return balance(raw);
    case 'string-reversal': return reverseString(raw);
    case 'next-greater': return greaterElements(raw);
  }
}

export type TextAction = { kind: 'edit'; text: string } | { kind: 'undo' | 'redo' };
export const historyExample: readonly TextAction[] = [
  { kind: 'edit', text: 'Code' }, { kind: 'edit', text: 'CodeVerse' },
  { kind: 'undo' }, { kind: 'redo' },
];
export const historyExercise: readonly TextAction[] = [
  { kind: 'edit', text: 'A' }, { kind: 'edit', text: 'AB' }, { kind: 'undo' },
  { kind: 'edit', text: 'AX' }, { kind: 'redo' },
];

export function buildHistory(actions: readonly TextAction[]) {
  const capacity = Math.max(1, actions.length);
  const undo = applicationStack<string>('Undo', capacity);
  const redo = applicationStack<string>('Redo', capacity);
  let text = '';
  const tokens = actions.map((action) => action.kind === 'edit' ? `Edit ${JSON.stringify(action.text)}` :
    action.kind === 'undo' ? 'Undo' : 'Redo');
  const run = trace(tokens, [undo, redo], textArrayStackJava);
  const code = run.code;
  const start = code('String text = "";', 'String[][] actions = {',
    ...actions.map((action) => `    {"${action.kind}", ${javaText(action.kind === 'edit' ? action.text : '')}},`), '};',
    'int capacity = Math.max(1, actions.length);',
    'ArrayStack undo = new ArrayStack(capacity);', 'ArrayStack redo = new ArrayStack(capacity);');
  const scan = code('for (String[] action : actions) {');
  const saveEdit = code('    if (action[0].equals("edit")) {', '        undo.push(text);');
  const edit = code('        text = action[1];');
  const clearRedo = code('        while (!redo.isEmpty()) redo.pop();');
  const checkUndo = code('    } else if (action[0].equals("undo")) {', '        if (undo.isEmpty()) continue;');
  const saveUndo = code('        redo.push(text);');
  const restoreUndo = code('        text = undo.pop();');
  const checkRedo = code('    } else {', '        if (redo.isEmpty()) continue;');
  const saveRedo = code('        undo.push(text);');
  const restoreRedo = code('        text = redo.pop();');
  const print = code('    }', '}', 'System.out.println(text);');
  function add(line: number, title: string, explanation: string, active?: number, result?: string) {
    run.add(line, title, explanation, text, { active, result });
  }
  add(start, 'Start with empty text and history', 'Edits save the current text. Undo and redo move between saved versions.');
  actions.forEach((action, index) => {
    add(scan, 'Read the next action', `Process ${tokens[index]}.`, index);
    if (action.kind === 'edit') {
      undo.push(text);
      add(saveEdit, 'Save the previous text', `Push ${JSON.stringify(text)} onto Undo.`, index);
      text = action.text;
      add(edit, 'Apply the edit', 'Replace the current text. A new edit starts a new history branch.', index);
      while (!redo.isEmpty()) {
        const discarded = redo.pop();
        add(clearRedo, 'Clear Redo', `Pop ${JSON.stringify(discarded)} to discard that version from the old branch.`, index);
      }
      return;
    }
    const undoing = action.kind === 'undo';
    const stored = undoing ? undo : redo;
    const other = undoing ? redo : undo;
    const source = undoing ? 'Undo' : 'Redo';
    const destination = undoing ? 'Redo' : 'Undo';
    if (stored.isEmpty()) {
      add(undoing ? checkUndo : checkRedo, `Nothing to ${action.kind}`, `${source} is empty. The current text stays the same.`, index);
      return;
    }
    other.push(text);
    add(undoing ? saveUndo : saveRedo, 'Save the current text', `Push ${JSON.stringify(text)} onto ${destination}.`, index);
    text = stored.pop();
    add(undoing ? restoreUndo : restoreRedo, 'Restore the saved text', `Pop ${JSON.stringify(text)} from ${source} and make it current.`, index);
  });
  add(print, 'Current text', 'The two stacks show the versions available for undo and redo.', undefined, text);
  return run.demo();
}
