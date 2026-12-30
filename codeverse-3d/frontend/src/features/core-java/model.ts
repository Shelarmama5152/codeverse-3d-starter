export type CoreId = `core-java/${string}/${string}`;
export type Field = { key: string; label: string; initial: string; options?: string[]; range?: [number, number]; max?: number };
export type Values = Record<string, string>;
export type Student = { id: number; name: string };
export type Diagram = 'flow' | 'memory' | 'tree' | 'branch' | 'threads' | 'network' | 'database' | 'packages' | 'runtime';
export type Step = { line: number; focus: number; note: string; values: string[] };
export type Walk = { sample: string; output: string; labels: string[]; steps: Step[]; rows?: Student[]; changedAt?: number };
export type Lesson = {
  slug: string; section: string; title: string; theory: string; syntax: string; mistake: string; practice: string;
  diagram?: Diagram; fields?: Field[]; preview?: 'awt' | 'swing' | 'events' | 'registration' | 'calculator' | 'advanced' | 'menus';
  requirements?: string; guide?: string[]; build: (input: Values, rows: Student[]) => Walk;
};
export type CoreTopic = Lesson & { id: CoreId };
export type Unit = { id: string; title: string; hours?: number; topics: CoreTopic[] };

export const numberField = (key: string, label: string, initial: number, min = -99, max = 99): Field =>
  ({ key, label, initial: String(initial), range: [min, max] });
export const choice = (key: string, label: string, ...options: string[]): Field => ({ key, label, initial: options[0], options });
export const textField = (key: string, label: string, initial: string, max = 24): Field => ({ key, label, initial, max });
export const jstr = (text: string) => JSON.stringify(text);
export function program(body: string, members = '', imports = '') {
  const indent = (text: string, prefix: string) => text.split('\n').map(line => prefix + line).join('\n');
  return [imports, 'class Demo {', members && indent(members, '    '),
    '    public static void main(String[] args) throws Exception {', indent(body, '        '), '    }', '}'].filter(Boolean).join('\n');
}

// Match statements in the generated example so custom inputs and optional branches keep their line numbers.
export type Trace = [statement: string, focus: number, note: string, values?: string[]];
export function walk(sample: string, output: string, labels: string[], ...trace: Trace[]): Walk {
  const lines = sample.split('\n');
  const steps = trace.map(([statement, focus, note, values = []]) => {
    const line = lines.findIndex(source => source.includes(statement)) + 1;
    if (!line) throw new Error('Missing example statement ' + statement);
    return { line, focus, note, values };
  });
  return { sample, output, labels, steps };
}

export function initialValues(topic: Lesson): Values {
  return Object.fromEntries((topic.fields ?? []).map(field => [field.key, field.initial]));
}

export function validate(topic: Lesson, input: Values) {
  for (const field of topic.fields ?? []) {
    if (field.key === 'name' && ['Search','SELECT','DELETE'].includes(input.action)) continue;
    if (field.key === 'id' && input.action === 'SELECT') continue;
    const value = input[field.key];
    if (field.range) {
      const [min, max] = field.range;
      if (!/^-?\d+$/.test(value) || +value < min || +value > max)
        return `Enter a whole number from ${min} to ${max} for ${field.label}.`;
    } else if (!value.trim() || value.length > (field.max ?? 64) || /[\u0000-\u001f]/.test(value)) {
      return `Enter 1–${field.max ?? 64} printable characters for ${field.label}.`;
    }
  }
  return '';
}
