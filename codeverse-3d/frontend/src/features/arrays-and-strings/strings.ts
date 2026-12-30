import { platformCapacity } from '../../types/simulation';
import type { Demo, DemoStep, LessonTab, Row, TopicGuide } from './course';

const stringRepresentation = {
  id: 'representation', title: 'String Representation',
  theory: 'A String stores text in UTF-16 units with indexes starting at 0. Strings are immutable, so their contents stay the same after creation.',
  use: 'Store text such as names or labels and use indexes when you need to inspect part of it.',
  tip: 'Many letters take one unit. Some characters, such as emoji, take two.',
} as const satisfies LessonTab;

export const stringTabs = [stringRepresentation, { id: 'methods', title: 'String Methods' }] as const;

type StringMethodGuide = TopicGuide & { type: string; fields?: string[]; defaults?: string[]; example?: string };

const methodGuides = {
  length: {
    type: 'int', theory: 'Count the UTF-16 units in the string.',
    use: 'Check whether text is empty or find where to stop a loop.',
    tip: 'Use length() on a String and the length field on an array.',
  },
  charAt: {
    type: 'char', theory: 'Read one UTF-16 unit at a given index.',
    use: 'Inspect a particular position, such as the first letter of a name.',
    tip: 'Choose an index from 0 up to length() - 1.', fields: ['Index'], defaults: ['0'],
  },
  substring: {
    type: 'String', theory: 'Return the part of a string from the start index up to, but excluding, the end index.',
    use: 'Extract a piece of text, such as an area code.',
    tip: 'Use text.length() as the end index to include the last unit.', fields: ['Start index', 'End index'], defaults: ['0', '3'],
  },
  equals: {
    type: 'boolean', theory: 'Compare the contents of two strings exactly, including letter case.',
    use: 'Check an exact match, such as a command with a required spelling and case.',
    tip: 'Use equals() for text equality. The == operator checks whether references point to the same object.',
    fields: ['Text to compare'], defaults: ['CodeVerse'],
  },
  equalsIgnoreCase: {
    type: 'boolean', theory: 'Compare strings while ignoring letter case.',
    use: 'Accept inputs such as “yes”, “Yes”, and “YES” as the same answer.',
    tip: 'Spaces and punctuation still affect the comparison.', fields: ['Text to compare'], defaults: ['codeverse'],
  },
  toUpperCase: {
    type: 'String', theory: 'Return the text in uppercase.',
    use: 'Format a display label or normalize an identifier to uppercase.',
    tip: 'Save the returned string to use the uppercase text. Locale.ROOT makes the conversion independent of your system language.',
  },
  toLowerCase: {
    type: 'String', theory: 'Return the text in lowercase.',
    use: 'Store identifiers with consistent capitalization.',
    tip: 'Save the returned string to use the lowercase text. Locale.ROOT makes the conversion independent of your system language.',
  },
  trim: {
    type: 'String', theory: 'Remove spaces and characters with values below a space from both ends.',
    use: 'Clean extra spaces or tabs around a search term.',
    tip: 'Spaces between words stay in place.', example: '  hello  ',
  },
  replace: {
    type: 'String', theory: 'Replace every occurrence of a literal target with the replacement text.',
    use: 'Change a repeated separator or word throughout a string.',
    tip: 'Use an empty replacement to remove the target everywhere.', fields: ['Text to replace', 'Replacement text'], defaults: ['Verse', 'Lab'],
  },
  contains: {
    type: 'boolean', theory: 'Check whether the given text appears anywhere in the string.',
    use: 'Check for a keyword when you only need a yes-or-no result.',
    tip: 'The search is case-sensitive. “Verse” and “verse” are different.', fields: ['Search text'], defaults: ['Verse'],
  },
  indexOf: {
    type: 'int', theory: 'Return the starting index of the first match, or -1 when the text is absent.',
    use: 'Find the location of a separator before extracting part of a string.',
    tip: 'Check for -1 before using the result as an index.', fields: ['Search text'], defaults: ['Verse'],
  },
  split: {
    type: 'String[]', theory: 'Divide a string into pieces wherever a delimiter matches.',
    use: 'Turn a simple comma-separated list into individual items.',
    tip: 'Java split() accepts a regular expression. Pattern.quote() makes the delimiter literal, and split() drops trailing empty pieces by default.',
    fields: ['Delimiter'], defaults: [','], example: 'red,green,blue',
  },
  startsWith: {
    type: 'boolean', theory: 'Check whether the string begins with a given prefix.',
    use: 'Identify an input with a required opening, such as a label that starts with “ID”.',
    tip: 'The prefix starts at index 0, so a leading space affects the result.', fields: ['Prefix'], defaults: ['Code'],
  },
  endsWith: {
    type: 'boolean', theory: 'Check whether the string ends with a given suffix.',
    use: 'Check a filename for a particular extension.',
    tip: 'Include the dot when checking for an extension such as “.txt”.', fields: ['Suffix'], defaults: ['.txt'], example: 'notes.txt',
  },
} satisfies Record<string, StringMethodGuide>;

export type StringMethod = keyof typeof methodGuides;
export const stringMethods: Record<StringMethod, StringMethodGuide> = methodGuides;
export const stringMethodNames = Object.keys(stringMethods) as StringMethod[];
export const maxStringUnits = 18;
export const maxArgumentUnits = 36;

export function stringExample(method?: StringMethod, customText?: string) {
  const config = method ? stringMethods[method] : undefined;
  const example = config?.example ?? 'CodeVerse';
  const source = method === 'charAt' && customText === '' ? example : customText ?? example;
  const args = [...(config?.defaults ?? [])];
  if (method === 'substring') args[1] = String(Math.min(Number(args[1]), source.length));
  return { source, args };
}

function indexes(start: number, end: number) {
  return Array.from({ length: Math.max(0, end - start) }, (_, index) => start + index);
}

function unitLabel(unit: string) {
  if (unit === ' ') return '␠';
  if (/[\s\p{C}\p{M}]/u.test(unit)) {
    return `U+${unit.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`;
  }
  return unit;
}

function matchOffsets(text: string, target: string) {
  if (!target.length) return indexes(0, text.length + 1);
  const matches: number[] = [];
  for (let at = text.indexOf(target); at >= 0; at = text.indexOf(target, at + target.length)) {
    matches.push(at);
  }
  return matches;
}

function piecesAt(text: string, matches: number[], width: number) {
  let start = 0;
  const pieces = matches.map((at) => {
    const piece = text.slice(start, at);
    start = at + width;
    return piece;
  });
  pieces.push(text.slice(start));
  return pieces;
}

function quoted(value: string) {
  return JSON.stringify(value);
}

function javaLiteral(value: string) {
  return quoted(value).replace(/[\u007f-\uffff]/g, (unit) => `\\u${unit.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

function foldCase(character: string) {
  if (character === 'İ') return 'i';
  const upper = character.toUpperCase();
  const simple = [...upper].length === 1 ? upper : character;
  return simple.toLowerCase();
}

export function buildStringDemo(text: string, method?: StringMethod, first = '', second = ''): Demo {
  const declaration = `String text = ${javaLiteral(text)};`;
  const cells = text.split('').map((unit, id) => ({ id, text: unitLabel(unit) }));
  const rows: Row[] = [];
  for (let offset = 0; offset < cells.length; offset += platformCapacity) {
    rows.push({ cells: cells.slice(offset, offset + platformCapacity), offset });
  }
  if (!rows.length) rows.push({ cells: [] });
  const steps: DemoStep[] = [];
  function add(line: number, title: string, explanation: string, active: number[] = [], result?: string) {
    steps.push({ line, title, explanation, result, rows: rows.map((row) => ({
      ...row, active: active.map((index) => index - (row.offset ?? 0)),
    })) });
  }
  add(1, 'Read the string', text.length ? 'Each block holds one UTF-16 unit. Indexes start at 0.' : 'The empty string has length 0 and no indexes.');
  if (!method) {
    for (const [index, unit] of text.split('').entries()) {
      add(3, `Index ${index}`, `Index ${index} holds ${quoted(unit)}. The block is labeled ${cells[index].text}.`, [index]);
    }
    add(5, 'Read the length', `This string has ${text.length} UTF-16 units.`, indexes(0, text.length), String(text.length));
    return { sample: [
      declaration, 'for (int i = 0; i < text.length(); i++) {',
      '    char unit = text.charAt(i);', '}', 'int units = text.length();',
    ].join('\n'), steps };
  }

  const type = stringMethods[method].type;
  let args = '';
  let result: string | number | boolean | string[];
  let highlighted: number[] = [];
  let finalNote = stringMethods[method].theory;
  const visit = (title: string, explanation: string, active: number[]) => add(2, title, explanation, active);
  switch (method) {
    case 'length':
      for (const { id } of cells) visit('Count a unit', `Count the unit at index ${id}. The count is now ${id + 1}.`, [id]);
      result = text.length;
      highlighted = indexes(0, text.length);
      break;
    case 'charAt': {
      const index = Number(first);
      args = String(index);
      highlighted = [index];
      result = text.charAt(index);
      break;
    }
    case 'substring': {
      const start = Number(first);
      const end = Number(second);
      args = `${start}, ${end}`;
      highlighted = indexes(start, end);
      result = text.slice(start, end);
      break;
    }
    case 'equals':
    case 'equalsIgnoreCase': {
      args = javaLiteral(first);
      result = text.length === first.length;
      if (!result) {
        finalNote = `The lengths differ (${text.length} and ${first.length}).`;
        break;
      }
      const ignoreCase = method === 'equalsIgnoreCase';
      let offset = 0;
      for (const unit of ignoreCase ? [...text] : text.split('')) {
        const other = first.slice(offset, offset + unit.length);
        const matches = ignoreCase ? foldCase(unit) === foldCase(other) : unit === other;
        const active = indexes(offset, offset + unit.length);
        visit('Compare text', `At index ${offset}, compare ${quoted(unit)} with ${quoted(other)}. ${matches ? 'They match.' : 'They differ.'}`, active);
        if (!matches) {
          result = false;
          highlighted = active;
          break;
        }
        offset += unit.length;
      }
      if (result) highlighted = indexes(0, text.length);
      break;
    }
    case 'toUpperCase':
    case 'toLowerCase': {
      args = 'java.util.Locale.ROOT';
      result = method === 'toUpperCase' ? text.toUpperCase() : text.toLowerCase();
      for (const { id } of cells) visit('Read the source', `The unit at index ${id} contributes to the case conversion.`, [id]);
      highlighted = indexes(0, text.length);
      break;
    }
    case 'trim': {
      let start = 0;
      let end = text.length;
      while (start < end && text.charCodeAt(start) <= 32) {
        visit('Trim from the start', `Leave out the unit at index ${start}.`, [start]);
        start++;
      }
      while (end > start && text.charCodeAt(end - 1) <= 32) {
        end--;
        visit('Trim from the end', `Leave out the unit at index ${end}.`, [end]);
      }
      result = text.slice(start, end);
      highlighted = indexes(start, end);
      break;
    }
    case 'replace':
    case 'split': {
      // Java split ignores a zero-width match at the start of the string.
      const matches = method === 'split' && !first ? indexes(1, text.length + 1) : matchOffsets(text, first);
      const parts = piecesAt(text, matches, first.length);
      args = method === 'replace' ? `${javaLiteral(first)}, ${javaLiteral(second)}` : `java.util.regex.Pattern.quote(${javaLiteral(first)})`;
      for (const at of matches) {
        const active = first ? indexes(at, at + first.length) : [Math.min(at, text.length - 1)];
        visit(method === 'replace' ? 'Mark a replacement' : 'Mark a split',
          first ? `${quoted(first)} matches at index ${at}.` : `The empty ${method === 'split' ? 'delimiter' : 'target'} matches at boundary ${at}.`, active);
      }
      if (method === 'split' && matches.length) {
        while (parts[parts.length - 1] === '') parts.pop();
      }
      result = method === 'replace' ? parts.join(second) : parts;
      highlighted = matches.flatMap((at) => indexes(at, at + first.length));
      break;
    }
    case 'contains':
    case 'indexOf': {
      args = javaLiteral(first);
      const found = text.indexOf(first);
      for (let at = 0; first && at <= text.length - first.length && (found < 0 || at <= found); at++) {
        visit('Check for a match', `Try ${quoted(first)} at index ${at}. ${at === found ? 'It matches.' : 'Keep searching.'}`,
          indexes(at, at + first.length));
      }
      result = method === 'contains' ? found >= 0 : found;
      if (found >= 0) highlighted = indexes(found, found + first.length);
      break;
    }
    case 'startsWith':
    case 'endsWith': {
      args = javaLiteral(first);
      const start = method === 'startsWith' ? 0 : text.length - first.length;
      highlighted = indexes(Math.max(0, start), Math.min(text.length, start + first.length));
      result = method === 'startsWith' ? text.startsWith(first) : text.endsWith(first);
      break;
    }
  }
  add(2, `Result of ${method}()`, finalNote, highlighted, JSON.stringify(result));
  return { sample: `${declaration}\n${type} result = text.${method}(${args});`, steps };
}
