import { javaExample } from './java';
import { limit, type ListKind, type Method } from './topics';

type Link = Cell | null;
type Cell = { id: number; value: number; next: Link; prev: Link; group?: string };
type Markers = Record<string, Link>;
export type ListFrame = {
  nodes: { id: number; value: number; next?: number; prev?: number; group?: string }[];
  markers: Record<string, number | undefined>;
  length: number;
  title: string;
  explanation: string;
  line: number;
  output: string;
};
const label = (node: Link) => node ? String(node.value) : 'null';

export function buildList(kind: ListKind, method: Method, values: number[], args: number[]) {
  const doubly = kind === 'doubly';
  const java = javaExample(doubly, method, values, args);
  const frames: ListFrame[] = [];
  const nodes: Cell[] = [];
  let head: Link = null;
  let tail: Link = null;
  let length = 0;
  let nextId = 0;
  let output = '';
  let result = '';
  let message = '';

  function step(key: string, title: string, explanation: string, markers: Markers = {}) {
    const line = java.steps.get(key);
    if (!line) throw new Error('Missing Java line for ' + key);
    frames.push({
      line, length, title, explanation, output,
      nodes: nodes.map(({ id, value, next, prev, group }) => ({ id, value, next: next?.id, prev: prev?.id, group })),
      markers: Object.fromEntries(Object.entries({ HEAD: head, TAIL: tail, ...markers }).map(([key, cell]) => [key, cell?.id])),
    });
  }

  function create(value: number, index = nodes.length) {
    const cell: Cell = { id: nextId++, value, next: null, prev: null };
    nodes.splice(index, 0, cell);
    return cell;
  }

  function addEnd(value: number, front: boolean) {
    const item = create(value, front ? 0 : nodes.length);
    const mark = { NEW: item };
    step(front ? 'prepend' : 'append', 'Create a node', `Store ${value}. Both endpoints still refer to the old list.`, mark);
    if (front) {
      item.next = head;
      step('prependNext', 'Connect to the old head', `The new node’s next link points to ${label(head)}.`, mark);
      if (!head) {
        tail = item;
        step('prependTail', 'Initialize tail', 'The first node will also be the last.', mark);
      } else if (doubly) {
        head.prev = item;
        step('prependPrev', 'Connect backward', 'The old head now points back to the new node.', mark);
      }
      head = item;
      step('prependHead', 'Move HEAD', 'The new node comes first.', mark);
    } else {
      if (!tail) {
        head = item;
        step('appendHead', 'Initialize head', 'An empty list needs a first node.', mark);
      } else {
        if (doubly) {
          item.prev = tail;
          step('appendPrev', 'Connect backward', 'Point the new node’s prev link at the old tail.', mark);
        }
        tail.next = item;
        step('appendNext', 'Extend the chain', 'Point the old tail’s next link at the new node.', mark);
      }
      tail = item;
      step('appendTail', 'Move TAIL', 'The new last node points to null.', mark);
    }
    length++;
    step(front ? 'prependLength' : 'appendLength', 'Count the new node', `Length is now ${length}.`, { CURRENT: item });
  }

  function get(index: number): Link {
    if (index < 0 || index >= length) {
      step('invalidGet', 'No node at this index', 'Return null before following any links.');
      return null;
    }
    let current = head!;
    step('get', 'Start at index 0', `Follow ${index} next link(s) to reach the requested node.`, { CURRENT: current });
    for (let i = 1; i <= index; i++) {
      current = current.next!;
      step('walk', 'Follow next', `At index ${i}, the value is ${current.value}.`, { CURRENT: current });
    }
    step('found', 'Found the node', `Return the reference at index ${index}.`, { CURRENT: current });
    return current;
  }

  function unlink(previous: Link, current: Cell) {
    const next = current.next;
    const marks = { PREVIOUS: previous, CURRENT: current, NEXT: next };
    step('save', 'Save the successor', `Keep a reference to ${label(next)} before detaching ${current.value}.`, marks);
    if (previous) {
      previous.next = next;
      step('unlinkNext', 'Bypass the node', `Previous now points to ${label(next)}.`, marks);
    } else {
      head = next;
      step('unlinkHead', 'Advance HEAD', 'The successor becomes the first node.', marks);
    }
    if (!next) {
      tail = previous;
      step('unlinkTail', 'Move TAIL', `The new tail is ${label(tail)}.`, marks);
    } else if (doubly) {
      next.prev = previous;
      step('unlinkPrev', 'Repair the backward link', `The successor points back to ${label(previous)}.`, marks);
    }
    current.next = null;
    step('detachNext', 'Release next', 'Clear the removed node’s forward link.', marks);
    if (doubly) {
      current.prev = null;
      step('detachPrev', 'Release prev', 'Clear the removed node’s backward link.', marks);
    }
    length--;
    nodes.splice(nodes.indexOf(current), 1);
    step('shorter', 'Reduce length', `Removed ${current.value}. The list has ${length} node(s).`, { PREVIOUS: previous, NEXT: next });
  }

  function moveFirst(previous: Link, current: Cell) {
    const moving = current.next!;
    const first = (previous ? previous.next : head)!;
    const marks = { PREVIOUS: previous, CURRENT: current, NEXT: moving };
    step('moving', 'Select the next node', `Move ${moving.value} to the start of this range.`, marks);
    step('range', 'Remember the range start', `The first node in the range holds ${first.value}.`, { ...marks, FIRST: first });
    current.next = moving.next;
    step('bypass', 'Bypass the moving node', `Current now points to ${label(current.next)}.`, marks);
    if (!current.next) {
      tail = current;
      step('rangeTail', 'Update TAIL', 'Current is now the final node.', marks);
    } else if (doubly) {
      current.next.prev = current;
      step('backfill', 'Restore the back link', 'The successor now points back to current.', marks);
    }
    moving.next = first;
    step('moveNext', 'Link to the range start', 'The moving node will come before the old first node.', marks);
    if (doubly) {
      first.prev = moving;
      step('firstPrev', 'Connect the old first node', 'Its prev link points back to the moving node.', marks);
      moving.prev = previous;
      step('movePrev', 'Set the new predecessor', 'The moving node points back to the node before the range.', marks);
    }
    if (previous) previous.next = moving;
    else head = moving;
    step(previous ? 'rangeLink' : 'rangeHead', 'Reconnect the range', 'The moving node now starts the range.', marks);
    nodes.splice(nodes.indexOf(moving), 1);
    nodes.splice(nodes.indexOf(first), 0, moving);
  }

  function represent() {
    step('build', 'Construct the list', 'The empty list starts with two null references and length zero.');
    if (!values.length) {
      step('empty', 'Empty constructor', 'No nodes are allocated.');
      return;
    }
    const first = create(values[0]);
    step('first', 'Allocate a node', 'The constructor stores the value. Every link starts at null.', { NEW: first });
    head = first;
    step('firstHead', 'Set HEAD', 'Head remembers the first node.');
    tail = first;
    step('firstTail', 'Set TAIL', 'Both references point to the same node.');
    length = 1;
    step('firstLength', 'Set length', 'The list now contains one node.');
    for (const value of values.slice(1)) addEnd(value, false);
  }

  function run() {
    const [arg, value] = args;
    if (method === 'representation') return represent();
    for (const v of values) {
      const item = create(v);
      if (tail) tail.next = item;
      else head = item;
      if (doubly) item.prev = tail;
      tail = item;
      length++;
    }
    if (method === 'hasloop' && tail && arg >= 0) {
      tail.next = nodes[arg];
      step('cycle', 'Create a temporary cycle', `Link the last node to index ${arg} for this test only.`, { TARGET: nodes[arg] });
    }
    step('call', java.syntax, `Start with ${length} node(s). HEAD is ${label(head)} and TAIL is ${label(tail)}.`);
    switch (method) {
      case 'getHead': case 'getTail': case 'getLength': {
        const endpoint = method === 'getHead' ? head : tail;
        result = method === 'getLength' ? String(length) : label(endpoint);
        step('read', 'Read the stored field', `Return ${result} directly. No traversal is needed.`, method === 'getLength' ? {} : { CURRENT: endpoint });
        break;
      }
      case 'printList': case 'printForward': case 'printBackward': case 'printAll': {
        const backward = method === 'printBackward';
        if (method === 'printAll') {
          output = 'Head: ' + label(head);
          step('printHead', 'Print HEAD', 'Show the first node.', { CURRENT: head });
          output += '\nTail: ' + label(tail);
          step('printTail', 'Print TAIL', 'Show the last node.', { CURRENT: tail });
          output += '\nLength: ' + length;
          step('printLength', 'Print length', 'Show the stored count.');
          output += '\nLinked List:';
          step('printTitle', 'Print the heading', 'Next, print the values in order.');
          if (!length) {
            output += '\nempty';
            step('printEmpty', 'Empty list', 'There are no nodes to print.');
            break;
          }
        }
        let current: Link = backward ? tail : head;
        step('print', 'Begin traversal', `Start at ${backward ? 'tail' : 'head'}.`, { CURRENT: current });
        while (current) {
          output += (output ? '\n' : '') + current.value;
          step('printValue', 'Print the current value', `Write ${current.value} on its own line.`, { CURRENT: current });
          current = backward ? current.prev : current.next;
          step('printMove', backward ? 'Follow prev' : 'Follow next', current ? 'Visit the neighbor.' : 'Stop at null.', { CURRENT: current });
        }
        break;
      }
      case 'get': case 'set': {
        const current = get(arg);
        if (method === 'get') result = label(current);
        else if (current) {
          const old = current.value;
          current.value = value;
          step('set', 'Update the value', `Replace ${old} with ${value}. The links stay in place.`, { CURRENT: current });
          result = 'true';
          step('setDone', 'Return true', 'The edit succeeded.', { CURRENT: current });
        } else {
          result = 'false';
          step('setFail', 'Return false', 'There was no node to edit.');
        }
        break;
      }
      case 'append': case 'prepend': case 'insert': {
        if (length >= limit) {
          message = `The 3D playground shows up to ${limit} nodes. Remove a node or build a shorter list first.`;
          break;
        }
        if (method !== 'insert') addEnd(arg, method === 'prepend');
        else {
          if (arg < 0 || arg > length) {
            result = 'false';
            step('invalidInsert', 'Index outside the list', 'The insertion index must be between zero and length.');
            break;
          }
          if (arg === 0 || arg === length) {
            step(arg ? 'atTail' : 'atHead', 'Insert at an endpoint', arg ? 'Use append at index length.' : 'Use prepend at index zero.');
            addEnd(value, !arg);
          } else {
            const previous = get(arg - 1)!;
            const item = create(value, arg);
            const marks = { PREVIOUS: previous, NEW: item, NEXT: previous.next };
            step('insert', 'Create a node', `Prepare ${value} at index ${arg}.`, marks);
            item.next = previous.next;
            step('insertNext', 'Save the successor', 'The new node points to the original next node.', marks);
            if (doubly) {
              item.prev = previous;
              step('insertPrev', 'Link to the predecessor', 'Point the new node back to previous.', marks);
              item.next!.prev = item;
              step('successorPrev', 'Update the successor', 'The next node points back to the new node.', marks);
            }
            previous.next = item;
            step('insertLink', 'Redirect next', 'The predecessor now leads to the new node.', marks);
            length++;
            step('insertLength', 'Count the insertion', `Length is now ${length}.`, marks);
          }
          result = 'true';
          step('insertDone', 'Return true', 'The new node is connected.');
        }
        break;
      }
      case 'removefirst': case 'removelast': case 'remove': {
        const index = method === 'remove' ? arg : method === 'removefirst' ? 0 : length - 1;
        if (index < 0 || index >= length) {
          result = 'null';
          step(method === 'remove' ? 'invalidRemove' : 'none', 'No node to remove', 'Return null. All references stay in place.');
          break;
        }
        let previous: Link = null;
        let current = head!;
        if (method === 'remove') {
          previous = index ? get(index - 1) : null;
          current = previous ? previous.next! : head!;
          step('before', 'Locate the predecessor', 'At index zero the predecessor is null.', { PREVIOUS: previous, CURRENT: current });
        } else if (method === 'removelast') {
          if (doubly) {
            current = tail!;
            previous = current.prev;
          } else {
            step('last', 'Start at head', 'Walk to the end, remembering the previous node.', { CURRENT: current });
            while (current.next) {
              previous = current;
              step('lastPrev', 'Remember current', 'Keep this reference before advancing.', { PREVIOUS: previous, CURRENT: current });
              current = current.next;
              step('lastNext', 'Advance current', 'Look for a node with no successor.', { PREVIOUS: previous, CURRENT: current });
            }
          }
        }
        step('remove', 'Select the node', `Detach ${current.value} at index ${index}.`, { PREVIOUS: previous, CURRENT: current });
        unlink(previous, current);
        result = label(current);
        step('removed', 'Return the detached node', `The removed value was ${result}.`);
        break;
      }
      case 'makeEmpty':
        head = null;
        step('clearHead', 'Release HEAD', 'The list no longer holds its first reference.');
        tail = null;
        step('clearTail', 'Release TAIL', 'Unreferenced nodes can now be reclaimed.');
        length = 0;
        nodes.length = 0;
        step('clear', 'Reset length', 'The empty list has length zero.');
        break;
      case 'reverse': {
        let current: Link = head;
        let previous: Link = null;
        step('reverse', 'Begin at head', 'The reversed chain starts empty.', { CURRENT: current });
        while (current) {
          const next: Link = current.next;
          const marks = { PREVIOUS: previous, CURRENT: current, NEXT: next };
          step('next', 'Save NEXT', 'Remember the untouched part of the list.', marks);
          current.next = previous;
          step('reverseNext', 'Reverse next', `Point ${current.value} toward ${label(previous)}.`, marks);
          if (doubly) {
            current.prev = next;
            step('reversePrev', 'Reverse prev', 'The old successor is now the predecessor.', marks);
          }
          previous = current;
          step('reversePrevious', 'Move PREVIOUS', 'This node starts the reversed chain.', { ...marks, PREVIOUS: previous });
          current = next;
          step('reverseCurrent', 'Advance CURRENT', 'Continue from the saved successor.', { CURRENT: current, PREVIOUS: previous });
        }
        tail = head;
        step('reverseTail', 'Move TAIL', 'The original first node becomes the last.');
        head = previous;
        step('reverseHead', 'Move HEAD', 'The last node visited becomes the first.');
        break;
      }
      case 'hasloop': case 'FindMiddleNode': case 'FindKNodeFromEnd': {
        let slow: Link = head;
        let fast: Link = head;
        const marks = () => ({ SLOW: slow, FAST: fast });
        const kth = method === 'FindKNodeFromEnd';
        if (kth && (arg <= 0 || arg > length)) {
          result = 'null';
          step('invalidK', 'No such position', 'k must be between 1 and length. Return null.');
          break;
        }
        step('pointers', 'Start both pointers at head', 'Track the nodes by identity.', marks());
        if (kth) {
          for (let i = 1; i < arg; i++) {
            fast = fast!.next;
            step('lead', 'Build a gap', `Fast is ${i} link(s) ahead.`, marks());
          }
          while (fast!.next) {
            fast = fast!.next;
            step('advance', 'Advance FAST', 'Move one link toward tail.', marks());
            slow = slow!.next;
            step('follow', 'Advance SLOW', 'Restore the gap of k − 1 links.', marks());
          }
        } else {
          while (fast?.next) {
            slow = slow!.next;
            step('slow', 'Move SLOW', 'Take one step.', marks());
            fast = fast.next.next;
            step('fast', 'Move FAST', 'Take two steps before comparing pointers.', marks());
            if (method === 'hasloop' && slow === fast) {
              result = 'true';
              step('meeting', 'Cycle detected', 'Both pointers reached the same node again.', marks());
              return;
            }
          }
        }
        if (method === 'hasloop') {
          result = 'false';
          step('acyclic', 'No cycle', 'Fast reached the end.', marks());
        } else {
          result = label(slow);
          step(kth ? 'kth' : 'middle', 'Read SLOW', `The ${kth ? 'requested' : 'middle'} node is ${result}.`, marks());
        }
        break;
      }
      case 'RemoveDuplicates': {
        let current: Link = head;
        step('duplicates', 'Start at head', 'Keep the first copy of each value.', { CURRENT: current });
        while (current) {
          let runner: Cell = current;
          step('runner', 'Start scanning ahead', `Look for another ${current.value}.`, { CURRENT: current, RUNNER: runner });
          while (runner.next) {
            const match = runner.next.value === current.value;
            const marks = { CURRENT: current, RUNNER: runner, NEXT: runner.next };
            step('compare', match ? 'Matching values' : 'Compare values', `Compare ${current.value} with ${runner.next.value}.`, marks);
            if (match) {
              step('duplicate', 'Remove the later copy', 'Keep the runner in place to check its new neighbor.', marks);
              unlink(runner, runner.next);
            } else {
              runner = runner.next;
              step('skip', 'Advance the runner', 'This value differs. Keep looking ahead.', { CURRENT: current, RUNNER: runner });
            }
          }
          current = current.next;
          step('unique', 'Advance CURRENT', 'Move to the next retained node.', { CURRENT: current });
        }
        break;
      }
      case 'BinaryToDecimal': {
        if (values.some(v => v !== 0 && v !== 1)) {
          message = 'Build a list of binary digits using only 0 and 1.';
          break;
        }
        let total = 0;
        step('zero', 'Start at zero', 'Read the most significant bit first.');
        for (const current of nodes) {
          step('bit', 'Read a bit', `The next digit is ${current.value}.`, { CURRENT: current });
          const before = total;
          total = 2 * total + current.value;
          step('double', 'Update the total', `${before} × 2 + ${current.value} = ${total}`, { CURRENT: current });
        }
        result = String(total);
        step('decimal', 'Return the total', `Decimal value is ${total}.`);
        break;
      }
      case 'partitionList': {
        const low: Cell[] = [], high: Cell[] = [];
        step('groups', 'Start two chains', `Split around ${arg}. Keep equal values in the second chain.`);
        let current: Link = head;
        while (current) {
          const next: Link = current.next;
          const marks = { CURRENT: current, NEXT: next };
          step('partitionNext', 'Save NEXT', 'Remember where traversal resumes.', marks);
          current.next = null;
          step('split', 'Detach the forward link', 'The current node will end its new chain.', marks);
          const smaller = current.value < arg;
          const group = smaller ? low : high;
          const key = smaller ? 'low' : 'high';
          const previous = group[group.length - 1] ?? null;
          current.group = smaller ? '< ' + arg : '≥ ' + arg;
          step('test', 'Choose a chain', `${current.value} belongs in the ${current.group} group.`, marks);
          if (doubly) {
            current.prev = previous;
            step(key + 'Prev', 'Set prev', 'Link back to the end of this group.', marks);
          }
          if (previous) previous.next = current;
          group.push(current);
          step(previous ? key + 'Next' : key, 'Extend the chain', `The group now contains ${group.map(label).join(', ')}.`, marks);
          step(key + 'Tail', 'Move the group tail', 'Remember the last node added to this chain.', { CURRENT: current });
          current = next;
          step('resume', 'Resume traversal', 'Continue with the saved node.', { CURRENT: current });
        }
        const smallTail = low[low.length - 1] ?? null;
        if (smallTail) {
          smallTail.next = high[0] ?? null;
          step('join', 'Join the chains', 'Link the smaller group to the other group.', { CURRENT: smallTail, NEXT: smallTail.next });
        }
        if (doubly && high.length) {
          high[0].prev = smallTail;
          step('joinPrev', 'Join backward', 'The first higher node points back to the smaller group’s tail.', { CURRENT: high[0] });
        }
        head = low[0] ?? high[0] ?? null;
        step('groupHead', 'Update HEAD', 'Start at the first nonempty group.');
        tail = high[high.length - 1] ?? smallTail;
        step('groupTail', 'Update TAIL', 'Finish at the last nonempty group.');
        break;
      }
      case 'reverseBetween': {
        const [start, end] = args;
        if (start < 0 || end >= length || start >= end) {
          step('invalidRange', 'No reversal needed', 'A single node or invalid range leaves the list intact.');
          break;
        }
        const previous = start ? get(start - 1) : null;
        const current = nodes[start];
        step('rangeBefore', 'Locate the boundary', 'Keep the predecessor outside the range.', { PREVIOUS: previous });
        step('start', 'Select the first node', 'It will become the last node of this range.', { CURRENT: current });
        for (let i = start; i < end; i++) {
          step('move', 'Extend the reversed range', 'Move the next node to the front of the range.', { CURRENT: current, NEXT: current.next });
          moveFirst(previous, current);
        }
        break;
      }
      case 'swapPairs': {
        let previous: Link = null;
        let first: Link = head;
        step('pair', 'Start with the first pair', 'Leave any odd final node alone.', { CURRENT: first });
        while (first?.next) {
          step('move', 'Swap neighbors', 'Move the second node before the first.', { CURRENT: first, NEXT: first.next });
          moveFirst(previous, first);
          previous = first;
          step('pairPrev', 'Move PREVIOUS', 'The old first node ends the swapped pair.', { PREVIOUS: previous });
          first = first.next;
          step('pairNext', 'Start the next pair', 'Follow next from the completed pair.', { PREVIOUS: previous, CURRENT: first });
        }
        step('pairTest', 'No complete pair remains', first ? 'Leave the last node in place.' : 'Every pair is complete.', { CURRENT: first });
        break;
      }
    }
  }

  run();
  // Traverse the final references so the next operation begins with the actual resulting chain.
  const order: Cell[] = [];
  for (let cell = head as Link; cell && order.length < length; cell = cell.next) order.push(cell);
  const live = order.map(cell => cell.value);
  if (!java.returns && !java.prints && !message) {
    nodes.splice(0, nodes.length, ...order);
    result = '[' + live.join(', ') + ']';
    step('output', 'Read the finished list', 'Follow next from HEAD to TAIL. The display now follows traversal order.');
    if (method === 'representation' && length) {
      frames.unshift({ ...frames[frames.length - 1], line: java.steps.get('node')!,
        title: 'Inside a node', explanation: doubly
          ? 'Each block holds one value. Follow next to the right and prev to the left. Step forward to build this list.'
          : 'Each block holds one value. The arrows show next references. Step forward to build this list.' });
    }
  }
  return { frames, live, result: java.prints ? output || '(no output)' : result, message, sample: java.sample, syntax: java.syntax };
}
