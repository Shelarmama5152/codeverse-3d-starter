import { javaConstructor, javaProgram, queueClass, type JavaLine } from './java';
import { logicalIndexes, operateQueue, type Frame, type QueueDemo, type QueueItem, type QueueState } from './model';
import { inserts, type QueueOperation } from './topics';

function seed(queue: QueueState): JavaLine[] {
  const { kind, front } = queue;
  const append = kind === 'deque' ? 'insertRear' : 'enqueue';
  const take = kind === 'deque' ? 'deleteFront' : 'dequeue';
  const lines: JavaLine[] = [['setup', `${queueClass[kind]} queue = ${javaConstructor(kind, queue.slots.length, queue.restriction)};`]];
  if (kind === 'linear' && front > 0) lines.push(
    '// Occupy the earlier slots, then remove them after loading the current values.',
    `for (int i = 0; i < ${front}; i++) queue.enqueue(0);`);
  if ((kind === 'circular' || kind === 'deque') && front > 0) lines.push(
    '// Move the front to the current slot with an empty queue.',
    `for (int i = 0; i < ${front}; i++) { queue.${append}(0); queue.${take}(); }`);
  logicalIndexes(queue).forEach((index) => {
    const item = queue.slots[index]!;
    lines.push(`queue.${append}(${item.value}${kind === 'priority' ? `, ${item.priority}` : ''});`);
  });
  if (kind === 'linear' && front > 0) lines.push(`for (int i = 0; i < ${front}; i++) queue.dequeue();`);
  return lines;
}

export function buildQueueMethod(queue: QueueState, operation: QueueOperation, input: QueueItem): QueueDemo {
  const frames: Frame[] = [{
    marker: 'setup', title: 'Read the starting array', explanation: `The queue has ${queue.size} entries and ${queue.slots.length} slots.`, queue,
  }];
  const outcome = operateQueue(queue, operation, input, (frame) => frames.push(frame));
  const insertsValue = inserts.includes(operation);
  const args = insertsValue ? `${input.value}${queue.kind === 'priority' ? `, ${input.priority ?? 0}` : ''}` : '';
  const call = `queue.${operation}(${args})`;
  const usage: JavaLine[] = [...seed(queue), 'try {'];
  if (insertsValue) usage.push(`    ${call};`, ['output', '    queue.display();']);
  else usage.push(['output', operation === 'display' ? `    ${call};` : `    System.out.println(${call});`]);
  usage.push('} catch (IllegalStateException | java.util.NoSuchElementException | UnsupportedOperationException ex) {',
    ['error', '    System.out.println(ex.getMessage());'], '}');
  frames.push({
    marker: outcome.failed ? 'error' : 'output', queue: outcome.queue, result: outcome.result,
    title: outcome.failed ? 'Show the queue error' : 'Read the result',
    explanation: outcome.failed ? outcome.result : 'The Java example prints the result of this operation.',
  });
  const java = javaProgram(queue.kind, usage);
  return { sample: java.sample, queue: outcome.queue, steps: frames.map((frame) => ({ ...frame, line: java.line(frame.marker) })), failed: outcome.failed };
}
