import { overflow, underflow } from './java';
import { inserts, removes, restrictionFor, type QueueKind, type QueueOperation, type Restriction } from './topics';

export type QueueItem = { value: number; priority?: number; label?: string; detail?: string };
export type QueueEntry = QueueItem & { id: number };
export type QueueState = {
  kind: QueueKind;
  restriction: Restriction;
  slots: readonly (QueueEntry | null)[];
  front: number;
  size: number;
  nextId: number;
};

export type QueueMotion = { kind: 'enter' | 'exit'; end: 'front' | 'rear' | 'priority'; slot: number; entry: QueueEntry };
export type GraphFrame = { vertices: number; edges: readonly (readonly [number, number])[]; seen: readonly number[]; active?: number };
export type Frame = {
  marker: string; queue: QueueState; title: string; explanation: string; focus?: number[];
  motion?: QueueMotion; output?: string; result?: string; graph?: GraphFrame;
};
export type QueueStep = Frame & { line: number };
export type QueueDemo = { sample: string; steps: QueueStep[]; queue: QueueState; failed?: boolean };
type Operation = { queue: QueueState; result: string; entry?: QueueEntry; failed?: boolean };

export function emptyQueue(kind: QueueKind, capacity: number, restriction: Restriction = 'none'): QueueState {
  if (!Number.isInteger(capacity) || capacity < 1) throw new Error('Capacity must be positive.');
  return { kind, restriction, slots: Array<null>(capacity).fill(null), front: kind === 'linear' ? -1 : 0, size: 0, nextId: 0 };
}

export function logicalIndexes(queue: QueueState) {
  return Array.from({ length: queue.size }, (_, i) => (queue.front + i) % queue.slots.length);
}

export function nextPrioritySlot(queue: QueueState) {
  let best = -1;
  queue.slots.forEach((entry, index) => {
    if (entry && (best < 0 || entry.priority! < queue.slots[best]!.priority!)) best = index;
  });
  return best;
}

export function endSlots(queue: QueueState) {
  const front = !queue.size ? -1 : queue.kind === 'priority' ? nextPrioritySlot(queue) : queue.front;
  const rear = queue.size ? (queue.front + queue.size - 1) % queue.slots.length : -1;
  return { front, rear };
}

export function isQueueFull(queue: QueueState) {
  return queue.kind === 'linear'
    ? queue.front + queue.size - 1 === queue.slots.length - 1
    : queue.size === queue.slots.length;
}

export function entryText(item: QueueItem) {
  return item.priority === undefined ? String(item.value) : `${item.value} (p=${item.priority})`;
}

export function queueText(queue: QueueState) {
  return `[${logicalIndexes(queue).map((index) => entryText(queue.slots[index]!)).join(', ')}]`;
}

export function operateQueue(queue: QueueState, operation: QueueOperation, input: QueueItem, record?: (frame: Frame) => void): Operation {
  const { size, kind, restriction, slots } = queue;
  const capacity = slots.length;
  const full = isQueueFull(queue);
  const insert = inserts.includes(operation);
  const remove = removes.includes(operation);
  const end: QueueMotion['end'] = operation === 'insertRear' || operation === 'enqueue' || operation === 'deleteRear' ||
    operation === 'rear' || operation === 'peekRear' ? 'rear' : kind === 'priority' ? 'priority' : 'front';
  const rearSlot = size ? (queue.front + size - 1) % capacity : -1;

  function add(marker: string, title: string, explanation: string, board = queue, focus?: number[], motion?: QueueMotion) {
    record?.({ marker, queue: board, title, explanation, focus, motion });
  }
  const blocked = restrictionFor(operation, restriction);
  if (blocked) {
    add(`${operation}.restriction`, 'Restricted operation', blocked);
    return { queue, result: blocked, failed: true };
  }

  if (insert) {
    if (full) {
      add(`${operation}.guard`, 'Check for overflow', kind === 'linear' && size < capacity
        ? 'Rear is at the last slot. A linear queue can reuse the earlier slots once it empties.'
        : 'All slots are occupied. A dequeue or deletion will make room.');
      return { queue, result: overflow, failed: true };
    }
    const index = kind === 'linear' ? rearSlot + 1 : kind === 'priority' ? size
      : end === 'front' ? (queue.front + capacity - 1) % capacity : (queue.front + size) % capacity;
    if (kind === 'circular' || kind === 'deque') {
      const calculation = end === 'front' ? `(${queue.front} + ${capacity} - 1) % ${capacity}` : `(${queue.front} + ${size}) % ${capacity}`;
      add(`${operation}.index`, 'Find the array slot', `${calculation} selects slot ${index}.`, queue, [index]);
    }
    const entry = { ...input, priority: kind === 'priority' ? input.priority ?? 0 : undefined, id: queue.nextId };
    const updated = [...slots];
    updated[index] = entry;
    const front = operation === 'insertFront' || (kind === 'linear' && !size) ? index : queue.front;
    const next = { ...queue, front, slots: updated, size: size + 1, nextId: queue.nextId + 1 };
    const wraps = size > 0 && ((end === 'rear' && rearSlot === capacity - 1 && index === 0) ||
      (end === 'front' && queue.front === 0 && index === capacity - 1));
    add(`${operation}.write`, wraps ? 'Wrap and insert' : 'Write to the array',
      `Place ${entryText(entry)} in slot ${index}. The size becomes ${next.size}.`, next, [index], { kind: 'enter', end, slot: index, entry });
    return { queue: next, result: queueText(next), entry };
  }

  if (operation === 'isEmpty' || operation === 'isFull' || operation === 'size') {
    const answer = operation === 'isEmpty' ? size === 0 : operation === 'isFull' ? full : size;
    const explanation = operation === 'isEmpty' ? (kind === 'linear' ? `Check whether front = ${queue.front} equals -1.` : `Check whether size = ${size} equals 0.`)
      : operation === 'size' ? `There are ${size} occupied slots.`
        : kind === 'linear' ? `Compare rear = ${rearSlot} to the last index, ${capacity - 1}.` : `Compare size = ${size} with capacity = ${capacity}.`;
    add(`${operation}.check`, 'Read the queue state', explanation);
    return { queue, result: String(answer) };
  }
  if (operation === 'display') {
    const indexes = logicalIndexes(queue);
    indexes.forEach((index) => add('display.read', 'Read the next slot', `Slot ${index} contains ${entryText(slots[index]!)}.`, queue, [index]));
    add('display.finish', 'Finish displaying', size ? 'The output contains each occupied entry in array traversal order.' : 'There are no occupied entries.');
    return { queue, result: queueText(queue) };
  }

  if (!size) {
    add(kind === 'priority' ? 'best.guard' : `${operation}.guard`, 'Check for underflow', 'The queue is empty. Insert a value before reading or removing one.');
    return { queue, result: underflow, failed: true };
  }
  let index = end === 'rear' ? rearSlot : queue.front;
  if (kind === 'priority') {
    for (let candidate = 1; candidate < size; candidate++) {
      const previous = index;
      const best = slots[index]!.priority!;
      const incoming = slots[candidate]!.priority!;
      if (incoming < best) index = candidate;
      add('best.compare', 'Compare priorities',
        `Compare priority ${incoming} at slot ${candidate} with ${best} at slot ${previous}. ${incoming < best ? 'Take the smaller number.' : incoming === best ? 'Keep the earlier entry on a tie.' : 'Keep the smaller number.'}`,
        queue, [previous, candidate]);
    }
  }
  const entry = slots[index]!;
  add(`${operation}.read`, 'Read the selected slot', `Slot ${index} contains ${entryText(entry)}.`, queue, [index]);
  if (!remove) return { queue, result: entryText(entry), entry };

  const updated = [...slots];
  let front = queue.front;
  if (kind === 'priority') {
    for (let i = index; i < size - 1; i++) updated[i] = updated[i + 1];
    updated[size - 1] = null;
  } else {
    updated[index] = null;
    if (end === 'front') front = (front + 1) % capacity;
    if (kind === 'linear' && size === 1) front = -1;
  }
  const next = { ...queue, slots: updated, size: size - 1, front };
  const explanation = kind === 'priority' ? 'Remove the selected entry and shift the later entries left.'
    : kind === 'linear' && size === 1 ? 'The queue is empty. Reset front and rear to -1 so the array can be reused.'
      : end === 'rear' ? 'Move rear back one slot in the circular array.'
        : `Advance front from ${index} to ${front}${kind === 'linear' ? '' : ' using modulo'}.`;
  const marker = kind === 'priority' && index < size - 1 ? 'dequeue.shift'
    : kind === 'linear' && size === 1 ? 'dequeue.reset' : `${operation}.remove`;
  add(marker, 'Remove the value', explanation, next, [index],
    { kind: 'exit', end, slot: index, entry });
  return { queue: next, result: entryText(entry), entry };
}

export function sampleQueue(kind: QueueKind, restriction: Restriction): QueueState {
  let queue = emptyQueue(kind, 5, restriction);
  if (kind === 'circular') {
    for (let i = 0; i < 2; i++) {
      queue = operateQueue(queue, 'enqueue', { value: 0 }).queue;
      queue = operateQueue(queue, 'dequeue', { value: 0 }).queue;
    }
  }
  [10, 20, 30].forEach((value, i) => {
    queue = operateQueue(queue, kind === 'deque' ? 'insertRear' : 'enqueue', { value, priority: kind === 'priority' ? (i ? 1 : 2) : undefined }).queue;
  });
  return queue;
}
