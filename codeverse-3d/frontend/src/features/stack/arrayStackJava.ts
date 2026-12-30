export const overflowMessage = 'Stack overflow: stack is full.';
export const underflowMessage = 'Stack underflow: stack is empty.';
export const capacityMessage = 'Capacity must be positive.';

type ElementType = 'int' | 'char' | 'String';

function stackMethods(type: ElementType) {
  const reference = type === 'String';
  return {
    constructor: [
      '    public ArrayStack(int capacity) {',
      `        if (capacity <= 0) throw new IllegalArgumentException("${capacityMessage}");`,
      '        this.capacity = capacity;',
      `        this.stack = new ${type}[capacity];`,
      '    }',
    ],
    push: [
      `    public void push(${type} value) {`,
      `        if (isFull()) throw new IllegalStateException("${overflowMessage}");`,
      '        top++;',
      '        stack[top] = value;',
      '    }',
    ],
    pop: [
      `    public ${type} pop() {`,
      `        if (isEmpty()) throw new java.util.NoSuchElementException("${underflowMessage}");`,
      `        ${type} value = stack[top];`,
      ...(reference ? ['        stack[top] = null;'] : []),
      '        top--;',
      '        return value;',
      '    }',
    ],
    peek: [
      `    public ${type} peek() {`,
      `        if (isEmpty()) throw new java.util.NoSuchElementException("${underflowMessage}");`,
      '        return stack[top];',
      '    }',
    ],
    display: [
      '    public void display() {',
      '        System.out.print("[");',
      '        for (int i = top; i >= 0; i--) {',
      '            if (i < top) System.out.print(", ");',
      '            System.out.print(stack[i]);',
      '        }',
      '        System.out.println("]");',
      '    }',
    ],
    isEmpty: ['    public boolean isEmpty() {', '        return top == -1;', '    }'],
    isFull: ['    public boolean isFull() {', '        return top == capacity - 1;', '    }'],
    size: ['    public int size() {', '        return top + 1;', '    }'],
    search: [
      `    public int search(${type} value) {`,
      '        for (int i = top; i >= 0; i--) {',
      reference ? '            if (java.util.Objects.equals(stack[i], value)) return top - i + 1;'
        : '            if (stack[i] == value) return top - i + 1;',
      '        }',
      '        return -1;',
      '    }',
    ],
  };
}

function stackClass(type: ElementType) {
  return [
    'final class ArrayStack {',
    `    private final ${type}[] stack;`,
    '    private int top = -1;',
    '    private final int capacity;',
    ...Object.values(stackMethods(type)).flatMap((method) => ['', ...method]),
    '}',
  ];
}

const methods = stackMethods('int');
export const arrayStackJava = stackClass('int');
export const charArrayStackJava = stackClass('char');
export const textArrayStackJava = stackClass('String');

export function methodLine(method: keyof typeof methods, statement: string) {
  const index = methods[method].findIndex((line) => line.trim().startsWith(statement));
  if (index < 0) throw new Error(`Missing ArrayStack line for ${method}: ${statement}`);
  return arrayStackJava.indexOf(methods[method][0]) + index + 1;
}

export function javaExample(statements: readonly string[], implementation: readonly string[] = arrayStackJava) {
  const header = ['class StackExample {', '    public static void main(String[] args) {'];
  const usage = [...header, ...statements.map((line) => `        ${line}`), '    }', '}', ''];
  return { sample: [...usage, ...implementation].join('\n'), mainOffset: header.length, implementationOffset: usage.length };
}
