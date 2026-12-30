import type { TopicGuide } from '../arrays-and-strings/course';

export const queueTitle = 'Queue';
export const maxQueueCapacity = 8;
export type QueueKind = 'linear' | 'circular' | 'priority' | 'deque';
export type Restriction = 'none' | 'input' | 'output';
export type QueueOperation = 'enqueue' | 'dequeue' | 'peek' | 'rear' | 'display' | 'isEmpty' | 'isFull' | 'size'
  | 'insertFront' | 'insertRear' | 'deleteFront' | 'deleteRear' | 'peekFront' | 'peekRear';

export type QueueMethod = TopicGuide & { id: QueueOperation; title: string; syntax: string; complexity: string };

const facts = {
  enqueue: ['void enqueue(int value)', 'Add a value at the rear. It waits behind the values already in the queue.', 'Put a new job at the back of a waiting line.'],
  dequeue: ['int dequeue()', 'Remove and return the value at the front.', 'Take the next job to process.'],
  peek: ['int peek()', 'Read the value at the front without removing it.', 'Inspect the next item before processing it.'],
  rear: ['int rear()', 'Read the value at the rear without removing it.', 'Inspect the last value added to the current line.'],
  display: ['void display()', 'Print the occupied entries in their current logical order.', 'Inspect the queue while debugging.'],
  isEmpty: ['boolean isEmpty()', 'Check whether the queue has any entries.', 'Guard a read or removal when no jobs may be waiting.'],
  isFull: ['boolean isFull()', 'Check whether another insertion can fit in this array.', 'Detect overflow before inserting an item.'],
  size: ['int size()', 'Return the number of occupied entries.', 'Count the jobs currently waiting.'],
  insertFront: ['void insertFront(int value)', 'Add a value before the current front.', 'Put an item at the beginning of a work list.'],
  insertRear: ['void insertRear(int value)', 'Add a value after the current rear.', 'Put an item at the end of a work list.'],
  deleteFront: ['int deleteFront()', 'Remove and return the front value.', 'Process the first item in a work list.'],
  deleteRear: ['int deleteRear()', 'Remove and return the rear value.', 'Discard or process the last item in a work list.'],
  peekFront: ['int peekFront()', 'Read the front value and leave the array unchanged.', 'Inspect the first item before removing it.'],
  peekRear: ['int peekRear()', 'Read the rear value and leave the array unchanged.', 'Inspect the last item before removing it.'],
} as const satisfies Record<QueueOperation, readonly [string, string, string]>;

export const inserts = ['enqueue', 'insertFront', 'insertRear'] as readonly QueueOperation[];
export const removes = ['dequeue', 'deleteFront', 'deleteRear'] as readonly QueueOperation[];

export function restrictionFor(operation: QueueOperation, restriction: Restriction) {
  if (restriction === 'input' && operation === 'insertFront') return 'Input restricted: insert only at the rear.';
  if (restriction === 'output' && operation === 'deleteRear') return 'Output restricted: delete only at the front.';
  return undefined;
}

function method(id: QueueOperation, kind: QueueKind, restriction: Restriction): QueueMethod {
  const [declaration, meaning, use] = facts[id];
  const blocked = restrictionFor(id, restriction);
  const priority = kind === 'priority';
  const priorityTheory = id === 'enqueue' ? 'Append a value and its priority. A smaller number gives the value higher priority.'
    : id === 'dequeue' ? 'Find and remove the entry with the smallest priority number. Shift the later entries left.'
      : id === 'peek' ? 'Find the entry with the smallest priority number and leave it in the array.' : meaning;
  const tip = blocked ?? (priority
    ? (id === 'display' ? 'Display shows insertion order. Removal searches by priority. Equal priorities are served in insertion order.'
      : 'A scan keeps the first entry on ties. This preserves insertion order among equal priorities.')
    : kind === 'linear' ? 'An empty queue resets both indexes. Until then, freed slots before front cannot be reused.'
      : 'Modulo (%) keeps indexes in the array. A size counter distinguishes an empty queue from a full one.');
  const syntax = priority && id === 'enqueue' ? 'void enqueue(int value, int priority)'
    : priority && (id === 'dequeue' || id === 'peek') ? `Entry ${id}()` : declaration;
  return {
    id, title: `${id}()`, syntax, theory: blocked ? `This operation is blocked in this mode. ${blocked}` : priority ? priorityTheory : meaning,
    use, tip,
    complexity: `${!blocked && (id === 'display' || (priority && (id === 'dequeue' || id === 'peek'))) ? 'O(n)' : 'O(1)'} time, O(1) extra space. The queue array uses O(capacity) space.`,
  };
}

const fifo = ['enqueue', 'dequeue', 'peek', 'rear', 'display', 'isEmpty', 'isFull', 'size'] as const;
const priorityMethods = ['enqueue', 'dequeue', 'peek', 'display', 'isEmpty', 'isFull', 'size'] as const;
const dequeMethods = ['insertFront', 'insertRear', 'deleteFront', 'deleteRear', 'peekFront', 'peekRear', 'display', 'isEmpty', 'isFull', 'size'] as const;

const guides = [
  { id: 'linear', title: 'Linear Queue', kind: 'linear', restriction: 'none', operations: fifo,
    intro: 'First In, First Out (FIFO). Front points to the oldest value, rear points to the newest, and capacity is the number of array slots. Freed slots before front stay unused until the queue empties.' },
  { id: 'circular', title: 'Circular Queue', kind: 'circular', restriction: 'none', operations: fifo,
    intro: 'FIFO with reusable slots. (index + 1) % capacity wraps from the last slot to slot 0. The size counter distinguishes empty from full.' },
  { id: 'priority', title: 'Priority Queue', kind: 'priority', restriction: 'none', operations: priorityMethods,
    intro: 'Smaller priority numbers are served first. Entries with equal priorities are served in insertion order.' },
  { id: 'deque', title: 'Double Ended Queue (Deque)', kind: 'deque', restriction: 'none', operations: dequeMethods,
    intro: 'A deque lets you insert and delete at either end of a circular array.' },
  { id: 'input-restricted', title: 'Input Restricted Deque', kind: 'deque', restriction: 'input', operations: dequeMethods,
    intro: 'Insert at the rear. Delete at the front or rear.' },
  { id: 'output-restricted', title: 'Output Restricted Deque', kind: 'deque', restriction: 'output', operations: dequeMethods,
    intro: 'Insert at the front or rear. Delete at the front.' },
] as const satisfies readonly {
  id: string; title: string; kind: QueueKind; restriction: Restriction; operations: readonly QueueOperation[]; intro: string;
}[];

export type QueueMethodSection = typeof guides[number]['id'];
export const queueMethodSections = guides.map(({ operations, ...section }) => ({
  ...section, topics: operations.map((operation) => ({
    ...method(operation, section.kind, section.restriction), operation,
    id: `queue/${section.id}/${operation}` as const,
  })),
}));

export const queueApplicationTitle = 'Applications of Queue';
export const queueApplications = [
  { id: 'printer', title: 'Printer Scheduling', theory: 'A FIFO queue prints jobs in their arrival order. Each job runs until all of its pages are printed.',
    use: 'Share a printer between people while keeping their jobs in order.', tip: 'The example takes one time unit per page. J1@3 means job 1 finished at time 3.',
    example: '3, 1, 4', exercise: '2, 4, 1', practice: 'Predict when each job finishes if the page counts are 2, 4, and 1.',
    complexity: 'O(n) queue operations for n jobs and O(n) array space.', format: 'Enter 1–6 page counts from 1 to 9, separated by commas.' },
  { id: 'round-robin', title: 'CPU Round Robin', theory: 'Give the front process one time slice. If it still has work, enqueue it at the rear so the next process gets a turn.',
    use: 'Share CPU time among processes that are ready to run.', tip: 'All processes arrive at time 0 in this example. The circular queue reuses the slots freed by previous turns.',
    example: '5, 3, 1', exercise: '4, 2, 3', practice: 'With a quantum of 2, predict which process finishes first for bursts 4, 2, and 3.',
    complexity: 'O(s + n) time and O(n) space for n processes and s time slices.', format: 'Enter 1–6 burst lengths from 1 to 9 and a quantum from 1 to 9.' },
  { id: 'priority-scheduling', title: 'Priority-Based Task Scheduling', theory: 'Scan the queue for the smallest priority number. Run that task first. Keep arrival order when priorities tie.',
    use: 'Process urgent tasks ahead of lower-priority work.', tip: 'Task numbers track arrival order. A smaller priority number means greater urgency.',
    example: '2, 1, 2', exercise: '3, 1, 1, 2', practice: 'Find the service order for priorities 3, 1, 1, and 2. Which task with priority 1 runs first?',
    complexity: 'O(n²) time to schedule n tasks with a scan per removal, and O(n) space.', format: 'Enter 1–6 comma-separated Java integers as priorities.' },
  { id: 'bfs', title: 'Breadth First Search (BFS)', theory: 'Visit the front vertex, then enqueue each unseen neighbor. A FIFO queue visits vertices in order of distance from the start.',
    use: 'Find shortest paths by edge count in an unweighted graph.', tip: 'Mark a vertex as seen when you enqueue it. This keeps it from entering the queue twice.',
    example: '0-1, 0-2, 1-3, 2-4', exercise: '0-2, 0-1, 1-4, 2-3, 3-4', practice: 'Start at vertex 0. Predict the visit order if neighbors are examined in increasing numeric order.',
    complexity: 'O(V²) time and O(V²) array space with the adjacency matrix used here. The queue itself is O(V).',
    format: 'Use up to 6 vertices numbered from 0. Enter undirected edges as 0-1, 1-2. Leave edges blank for isolated vertices.' },
] as const satisfies readonly (TopicGuide & {
  id: string; title: string; format: string; example: string; exercise: string; practice: string; complexity: string;
})[];

export type QueueApplication = typeof queueApplications[number]['id'];
