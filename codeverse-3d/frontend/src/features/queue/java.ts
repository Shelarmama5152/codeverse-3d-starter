import type { QueueKind, Restriction } from './topics';

export const overflow = 'Queue overflow: no slot is available.';
export const underflow = 'Queue underflow: the queue is empty.';
export const blockedFront = 'Input restricted: insert only at the rear.';
export const blockedRear = 'Output restricted: delete only at the front.';

export type JavaLine = string | readonly [marker: string, code: string];

export const queueClass: Record<QueueKind, string> = {
  linear: 'ArrayQueue', circular: 'CircularQueue', priority: 'ArrayPriorityQueue', deque: 'ArrayDoubleEndedQueue',
};

export function javaConstructor(kind: QueueKind, capacity: number | string, restriction: Restriction = 'none') {
  const mode = kind === 'deque' ? `, ArrayDoubleEndedQueue.Mode.${restriction.toUpperCase()}` : '';
  return `new ${queueClass[kind]}(${capacity}${mode})`;
}

function constructorFor(kind: QueueKind, entry = 'int'): JavaLine[] {
  const mode = kind === 'deque' ? ', Mode mode' : '';
  return [
    `    ${queueClass[kind]}(int capacity${mode}) {`,
    '        if (capacity <= 0) throw new IllegalArgumentException("Capacity must be positive.");',
    '        this.capacity = capacity;',
    `        queue = new ${entry}[capacity];`,
    ...(mode ? ['        this.mode = java.util.Objects.requireNonNull(mode);'] : []),
    '    }', '',
  ];
}

const room = `if (isFull()) throw new IllegalStateException("${overflow}");`;
const present = `if (isEmpty()) throw new java.util.NoSuchElementException("${underflow}");`;

function method(name: string, signature: string, lines: readonly JavaLine[]): JavaLine[] {
  return [
    `    ${signature} {`,
    ...lines.map((line): JavaLine => typeof line === 'string' ? `        ${line}` : [`${name}.${line[0]}`, `        ${line[1]}`]),
    '    }', '',
  ];
}

function display(element: string): JavaLine[] {
  return method('display', 'void display()', [
    'System.out.print("[");', 'for (int i = 0; i < size(); i++) {',
    '    if (i > 0) System.out.print(", ");', ['read', `    System.out.print(${element});`],
    '}', ['finish', 'System.out.println("]");'],
  ]);
}

function queries(empty: string, full: string, size: string): JavaLine[] {
  return [
    ...method('isEmpty', 'boolean isEmpty()', [['check', `return ${empty};`]]),
    ...method('isFull', 'boolean isFull()', [['check', `return ${full};`]]),
    ...method('size', 'int size()', [['check', `return ${size};`]]),
  ];
}

function readEnd(name: string, element: string): JavaLine[] {
  return method(name, `int ${name}()`, [['guard', present], ['read', `return ${element};`]]);
}

function linearJava(): JavaLine[] {
  return [
    'final class ArrayQueue {',
    '    private final int[] queue;',
    '    private final int capacity;',
    '    private int front = -1, rear = -1;', '',
    ...constructorFor('linear'),
    ...method('enqueue', 'void enqueue(int value)', [
      ['guard', room], 'if (isEmpty()) front = 0;', ['write', 'queue[++rear] = value;'],
    ]),
    ...method('dequeue', 'int dequeue()', [
      ['guard', present], ['read', 'int value = queue[front];'],
      ['remove', 'front++;'], ['reset', 'if (front > rear) front = rear = -1;'], 'return value;',
    ]),
    ...readEnd('peek', 'queue[front]'), '    int front() { return peek(); }', '',
    ...readEnd('rear', 'queue[rear]'),
    ...display('queue[front + i]'),
    ...queries('front == -1', 'rear == capacity - 1', 'isEmpty() ? 0 : rear - front + 1'),
    '}',
  ];
}

function ringJava(deque: boolean): JavaLine[] {
  const insert = deque ? 'insertRear' : 'enqueue';
  const remove = deque ? 'deleteFront' : 'dequeue';
  return [
    `final class ${deque ? 'ArrayDoubleEndedQueue' : 'CircularQueue'} {`,
    '    private final int[] queue;',
    '    private final int capacity;',
    '    private int front, size;',
    ...(deque ? ['    enum Mode { NONE, INPUT, OUTPUT }', '    private final Mode mode;'] : []), '',
    ...constructorFor(deque ? 'deque' : 'circular'),
    ...method(insert, `void ${insert}(int value)`, [
      ['guard', room], ['index', 'int slot = (front + size) % capacity;'], ['write', 'queue[slot] = value;'], 'size++;',
    ]),
    ...method(remove, `int ${remove}()`, [
      ['guard', present], ['read', 'int value = queue[front];'], ['remove', 'front = (front + 1) % capacity;'], 'size--;', 'return value;',
    ]),
    ...(deque ? [
      ...method('insertFront', 'void insertFront(int value)', [
        ['restriction', `if (mode == Mode.INPUT) throw new UnsupportedOperationException("${blockedFront}");`],
        ['guard', room], ['index', 'front = (front + capacity - 1) % capacity;'],
        ['write', 'queue[front] = value;'], 'size++;',
      ]),
      ...method('deleteRear', 'int deleteRear()', [
        ['restriction', `if (mode == Mode.OUTPUT) throw new UnsupportedOperationException("${blockedRear}");`],
        ['guard', present], ['read', 'int value = queue[(front + size - 1) % capacity];'],
        ['remove', 'size--;'], 'return value;',
      ]),
    ] : []),
    ...readEnd(deque ? 'peekFront' : 'peek', 'queue[front]'),
    ...readEnd(deque ? 'peekRear' : 'rear', 'queue[(front + size - 1) % capacity]'),
    ...display('queue[(front + i) % capacity]'),
    ...queries('size == 0', 'size == capacity', 'size'),
    '}',
  ];
}

function priorityJava(): JavaLine[] {
  return [
    'final class ArrayPriorityQueue {',
    '    static final class Entry {',
    '        final int value, priority;',
    '        Entry(int value, int priority) { this.value = value; this.priority = priority; }',
    '        public String toString() { return value + " (p=" + priority + ")"; }',
    '    }', '',
    '    private final Entry[] queue;',
    '    private final int capacity;',
    '    private int size;', '',
    ...constructorFor('priority', 'Entry'),
    ...method('enqueue', 'void enqueue(int value, int priority)', [
      ['guard', room], ['write', 'queue[size++] = new Entry(value, priority);'],
    ]),
    ...method('best', 'private int firstByPriority()', [
      ['guard', present], 'int best = 0;', 'for (int i = 1; i < size; i++) {',
      ['compare', '    if (queue[i].priority < queue[best].priority) best = i;'],
      '}', 'return best;',
    ]),
    ...method('dequeue', 'Entry dequeue()', [
      'int slot = firstByPriority();', ['read', 'Entry value = queue[slot];'],
      ['shift', 'for (int i = slot; i < size - 1; i++) queue[i] = queue[i + 1];'],
      ['remove', 'queue[--size] = null;'], 'return value;',
    ]),
    ...method('peek', 'Entry peek()', [['read', 'return queue[firstByPriority()];']]),
    ...display('queue[i]'), ...queries('size == 0', 'size == capacity', 'size'),
    '}',
  ];
}

export function queueJava(kind: QueueKind): JavaLine[] {
  switch (kind) {
    case 'linear': return linearJava();
    case 'circular': return ringJava(false);
    case 'deque': return ringJava(true);
    case 'priority': return priorityJava();
  }
}

export function javaProgram(kind: QueueKind, body: readonly JavaLine[]) {
  const lines: JavaLine[] = [
    'class QueueExample {', '    public static void main(String[] args) {',
    ...body.map((line): JavaLine => typeof line === 'string' ? `        ${line}` : [line[0], `        ${line[1]}`]),
    '    }', '}', '', ...queueJava(kind),
  ];
  const markers = new Map<string, number>();
  const sample = lines.map((line, i) => {
    if (typeof line === 'string') return line;
    markers.set(line[0], i + 1);
    return line[1];
  }).join('\n');
  return { sample, line(marker: string) {
    const index = markers.get(marker);
    if (index === undefined) throw new Error(`Missing queue Java line ${marker}`);
    return index;
  } };
}
