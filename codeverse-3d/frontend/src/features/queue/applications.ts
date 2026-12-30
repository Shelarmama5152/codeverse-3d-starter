import { readInteger } from '../simulation/arrayOperations';
import { javaConstructor, javaProgram, queueClass, type JavaLine } from './java';
import { emptyQueue, operateQueue, type Frame, type GraphFrame, type QueueDemo, type QueueItem } from './model';
import type { QueueApplication, QueueKind, QueueOperation } from './topics';

export type ApplicationInput = { values: string; quantum: string; vertices: string; start: string };

function list(raw: string, positive: boolean) {
  const entries = raw.split(',');
  if (entries.length > 6) throw new Error('Enter at most six values.');
  return entries.map((entry, index) => {
    const value = readInteger(entry);
    if (value === null || (positive && (value < 1 || value > 9))) {
      throw new Error(`Value ${index + 1} must be ${positive ? 'an integer from 1 to 9' : 'a Java int'}.`);
    }
    return value;
  });
}

function bounded(text: string, min: number, max: number, label: string) {
  const value = readInteger(text);
  if (value === null || value < min || value > max) throw new Error(`${label} must be an integer from ${min} to ${max}.`);
  return value;
}

function trace(kind: QueueKind, capacity: number, graph?: () => GraphFrame) {
  let queue = emptyQueue(kind, capacity);
  const frames: Frame[] = [];
  const results: string[] = [];
  const output = () => results.join(', ');

  function note(marker: string, title: string, explanation: string) {
    frames.push({ marker, title, explanation, queue, output: output(), graph: graph?.() });
  }

  function move(operation: QueueOperation, item: QueueItem, marker: string, title: string, explanation: string) {
    const outcome = operateQueue(queue, operation, item, (frame) => {
      // Show the Java helper when it performs priority comparisons or wraparound.
      if (frame.marker === 'best.compare' || frame.marker.endsWith('.index')) {
        frames.push({ ...frame, output: output(), graph: graph?.() });
      } else if (frame.motion) {
        frames.push({ ...frame, marker, title, explanation, output: output(), graph: graph?.() });
      }
    });
    if (outcome.failed) throw new Error(outcome.result);
    queue = outcome.queue;
    return outcome.entry!.value;
  }

  return { note, move, result: (value: string) => results.push(value), finish(body: JavaLine[]): QueueDemo {
    note('output', 'Read the result', 'The output records the order in which the jobs or vertices were processed.');
    frames[frames.length - 1].result = output();
    const java = javaProgram(kind, body);
    return { sample: java.sample, queue, steps: frames.map((frame) => ({ ...frame, line: java.line(frame.marker) })) };
  } };
}

function scheduling(id: Exclude<QueueApplication, 'bfs'>, input: ApplicationInput) {
  const priority = id === 'priority-scheduling';
  const cpu = id === 'round-robin';
  const values = list(input.values, !priority);
  const quantum = cpu ? bounded(input.quantum, 1, 9, 'Quantum') : 0;
  const kind: QueueKind = priority ? 'priority' : cpu ? 'circular' : 'linear';
  const variable = priority ? 'priorities' : cpu ? 'remaining' : 'pages';
  const prefix = priority ? 'T' : cpu ? 'P' : 'J';
  const name = (job: number) => `${prefix}${job + 1}`;
  const demo = trace(kind, values.length);
  const remaining = [...values];
  const item = (job: number): QueueItem => ({
    value: job, label: name(job), priority: priority ? values[job] : undefined,
    detail: priority ? undefined : cpu ? `${remaining[job]} left` : `${values[job]} pages`,
  });
  const processing = priority ? '    int job = queue.dequeue().value;' : '    int job = queue.dequeue();';
  const body: JavaLine[] = [
    `int[] ${variable} = {${values.join(', ')}};`,
    ['start', `${queueClass[kind]} queue = ${javaConstructor(kind, `${variable}.length`)};`],
    ['arrival', `for (int job = 0; job < ${variable}.length; job++) queue.enqueue(job${priority ? ', priorities[job]' : ''});`],
    ...(cpu ? [`int quantum = ${quantum};`] : []), ...(!priority ? ['int time = 0;'] : []), 'StringBuilder output = new StringBuilder();',
    'while (!queue.isEmpty()) {', ['take', processing],
  ];
  if (cpu) body.push(
    '    int slice = Math.min(remaining[job], quantum);',
    '    remaining[job] -= slice;', ['work', '    time += slice;'],
    '    if (remaining[job] > 0) {', ['return', '        queue.enqueue(job);'], '        continue;', '    }',
  );
  else if (!priority) body.push(['work', '    time += pages[job];']);
  body.push('    if (output.length() > 0) output.append(", ");',
    ['finish', `    output.append("${prefix}").append(job + 1)${priority ? '' : '.append("@").append(time)'};`],
    '}', ['output', 'System.out.println(output);']);

  demo.note('start', 'Open the waiting queue', cpu ? `All processes arrive at time 0. Each turn runs for up to ${quantum} time units.`
    : priority ? 'All tasks arrive in the listed order.' : 'All print jobs arrive in the listed order.');
  values.forEach((_, job) => demo.move('enqueue', item(job), 'arrival', 'Queue an arrival', `Enqueue ${name(job)} at the rear.`));
  let pending = values.length;
  let time = 0;
  while (pending) {
    const job = demo.move('dequeue', { value: 0 }, 'take', 'Take the next job',
      priority ? 'Remove the earliest entry with the smallest priority number.' : 'Dequeue the job at the front.');
    pending--;
    if (!priority) {
      const slice = cpu ? Math.min(remaining[job], quantum) : values[job];
      remaining[job] -= slice;
      time += slice;
      demo.note('work', cpu ? 'Run one time slice' : 'Print the pages',
        `${name(job)} uses ${slice} time units. The clock reads ${time}${cpu ? ` and ${remaining[job]} units of work remain` : ''}.`);
    }
    if (cpu && remaining[job] > 0) {
      demo.move('enqueue', item(job), 'return', 'Return the process to the rear', `${name(job)} goes behind the processes that are waiting.`);
      pending++;
    } else {
      demo.result(priority ? name(job) : `${name(job)}@${time}`);
      demo.note('finish', 'Record the completed job', priority ? `${name(job)} is next in the service order.` : `${name(job)} finishes at time ${time}.`);
    }
  }
  return demo.finish(body);
}

function bfs(input: ApplicationInput) {
  const vertices = bounded(input.vertices, 1, 6, 'Vertex count');
  const start = bounded(input.start, 0, vertices - 1, 'Starting vertex');
  const links = Array.from({ length: vertices }, () => Array<boolean>(vertices).fill(false));
  const edges: [number, number][] = [];
  const rawEdges = input.values.trim() ? input.values.split(',') : [];
  if (rawEdges.length > 15) throw new Error('Use at most 15 edges.');
  rawEdges.forEach((edge, index) => {
    const pair = /^(\d+)\s*-\s*(\d+)$/.exec(edge.trim());
    if (!pair) throw new Error(`Edge ${index + 1} must look like 0-1.`);
    const a = bounded(pair[1], 0, vertices - 1, `Edge ${index + 1} vertex`);
    const b = bounded(pair[2], 0, vertices - 1, `Edge ${index + 1} vertex`);
    if (a === b) throw new Error(`Edge ${index + 1} must connect two different vertices.`);
    if (!links[a][b]) edges.push([a, b]);
    links[a][b] = links[b][a] = true;
  });
  const seen: number[] = [];
  let active: number | undefined;
  const demo = trace('linear', vertices, () => ({ vertices, edges, seen: [...seen], active }));
  const body: JavaLine[] = [
    `int vertices = ${vertices}, start = ${start};`,
    `int[][] edges = {${edges.map(([a, b]) => `{${a}, ${b}}`).join(', ')}};`,
    'boolean[][] graph = new boolean[vertices][vertices];',
    'for (int[] edge : edges) graph[edge[0]][edge[1]] = graph[edge[1]][edge[0]] = true;',
    'boolean[] seen = new boolean[vertices];',
    ['start', 'ArrayQueue queue = new ArrayQueue(vertices);'],
    'seen[start] = true;', ['arrival', 'queue.enqueue(start);'],
    'StringBuilder output = new StringBuilder();',
    'while (!queue.isEmpty()) {', ['take', '    int vertex = queue.dequeue();'],
    '    if (output.length() > 0) output.append(", ");', ['visit', '    output.append(vertex);'],
    '    for (int next = 0; next < vertices; next++) {',
    '        if (graph[vertex][next] && !seen[next]) {',
    ['mark', '            seen[next] = true;'], ['neighbor', '            queue.enqueue(next);'],
    '        }', '    }', '}', ['output', 'System.out.println(output);'],
  ];
  demo.note('start', 'Read the graph', 'Edges are undirected. The queue holds discovered vertices that are waiting to be visited.');
  seen.push(start);
  active = start;
  demo.move('enqueue', { value: start }, 'arrival', 'Enqueue the starting vertex', `Mark vertex ${start} as seen and put it in the queue.`);
  let pending = 1;
  while (pending) {
    active = undefined;
    const current = demo.move('dequeue', { value: 0 }, 'take', 'Dequeue the next vertex', 'Take the earliest vertex still waiting.');
    pending--;
    active = current;
    demo.result(String(current));
    demo.note('visit', 'Visit the vertex', `Add vertex ${current} to the traversal order.`);
    for (let next = 0; next < vertices; next++) {
      if (!links[current][next] || seen.includes(next)) continue;
      seen.push(next);
      active = next;
      demo.note('mark', 'Discover a neighbor', `Vertex ${next} can be reached from ${current}. Mark it as seen.`);
      demo.move('enqueue', { value: next }, 'neighbor', 'Queue the neighbor', `Enqueue vertex ${next} so it can be visited later.`);
      pending++;
    }
  }
  active = undefined;
  return demo.finish(body);
}

export function buildQueueApplication(id: QueueApplication, input: ApplicationInput): QueueDemo {
  if (input.values.length > 300) throw new Error('Use a shorter input for this walkthrough.');
  return id === 'bfs' ? bfs(input) : scheduling(id, input);
}
