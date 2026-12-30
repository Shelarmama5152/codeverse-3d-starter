export type ListKind = 'singly' | 'doubly';
export const limit = 8;

function guide(theory: string, use: string, tip: string, time = 'O(1)') {
  return { theory, use, tip, time };
}

const lessons = {
  representation: guide('A Node holds an integer and references its neighbors. The list stores head, tail and length.', 'Use linked nodes when items grow or move without shifting array slots.', 'The added no-argument constructor starts empty. The original value constructor makes one node both head and tail.', 'O(n) to build, O(1) per node'),
  getHead: guide('Head points to the first node.', 'Start a walk or inspect the first item.', 'An empty list returns null.'),
  getTail: guide('Tail remembers the last node.', 'Read the last item without walking from head.', 'A normal tail has no next node.'),
  getLength: guide('Length counts the nodes in the list.', 'Check the size before choosing an index.', 'The last valid index is length − 1.'),
  printList: guide('Follow next from head and print each value.', 'Inspect the list in order.', 'Stop when current reaches null.', 'O(n)'),
  printForward: guide('Follow next from head to tail.', 'Read items in insertion order after appending.', 'Check the first and last printed values against head and tail.', 'O(n)'),
  printBackward: guide('Start at tail and follow prev to head.', 'Read the items in reverse order without changing links.', 'The first node has a null prev link.', 'O(n)'),
  printAll: guide('Print both endpoints, the length and the values.', 'Check the list after editing it.', 'An empty list has two null endpoints and length zero.', 'O(n)'),
  append: guide('Create a node after the current tail.', 'Add an item at the end in constant time.', 'The first item becomes both head and tail.'),
  prepend: guide('Link a new node before the old head.', 'Add an item at the beginning.', 'Save the old head as the new node’s next neighbor.'),
  insert: guide('Place a node at a zero-based index, keeping the old successor reachable.', 'Add an item between two existing nodes.', 'Index length means append. Index zero means prepend.', 'O(n) worst case'),
  removefirst: guide('Move head forward and detach the old first node.', 'Take an item from the front.', 'Removing the only node clears tail too.'),
  removelast: guide('Detach the last node and move tail to its predecessor.', 'Take an item from the back.', 'A single node has no predecessor.', 'O(n)'),
  remove: guide('Bypass the node at a zero-based index, then detach it.', 'Delete a chosen position while keeping its neighbors connected.', 'remove(int index) drops the unused value argument from the supplied method. Invalid indexes return null.', 'O(n)'),
  get: guide('Walk from head until the requested index.', 'Look up a node by position.', 'The first node is at index zero. Invalid indexes return null.', 'O(n)'),
  set: guide('Find a node and replace its value in place.', 'Edit an item while preserving its links.', 'The boolean result tells you whether the edit succeeded.', 'O(n)'),
  makeEmpty: guide('Release both endpoints and set length to zero.', 'Clear the whole list at once.', 'Java can reclaim nodes once nothing references them.'),
  reverse: guide('Reverse each link, then exchange the endpoints.', 'Change the traversal order in place.', 'Save the original next node before changing a link. The loop also handles an empty list.', 'O(n)'),
  hasloop: guide('Floyd’s algorithm moves slow one link and fast two. Meeting again proves a cycle.', 'Check whether traversal can continue forever.', 'Choose a loop target to temporarily connect tail to that index. Compare node identities, even when values repeat.', 'O(n)'),
  FindMiddleNode: guide('When fast reaches the end, slow has covered half the list.', 'Find the middle in one pass.', 'For an even length this returns the second middle node.', 'O(n)'),
  FindKNodeFromEnd: guide('Give fast a lead of k − 1 links. Move both pointers until fast reaches tail.', 'Count from the end in one pass.', 'k starts at 1. Checking k against length prevents a null dereference.', 'O(n)'),
  RemoveDuplicates: guide('For each node, a runner looks ahead and removes later copies.', 'Keep only the first occurrence of each value.', 'Keep the runner in place after a match. Update tail when deleting the last copy.', 'O(n²)'),
  BinaryToDecimal: guide('Read bits from left to right. Double the running value and add the next bit.', 'Convert a list of binary digits to an integer.', 'Only 0 and 1 are valid. Leading zeros are fine.', 'O(n)'),
  partitionList: guide('Build two chains, one below the pivot and one at or above it. Join the chains.', 'Group values while keeping their relative order.', 'If one chain is empty, the other supplies both endpoints.', 'O(n)'),
  reverseBetween: guide('Move each following node to the front of the selected range.', 'Reverse a zero-based, inclusive range in place.', 'Check both bounds first. A range ending at the last node changes tail.', 'O(n)'),
  swapPairs: guide('Move the second node of each pair in front of the first.', 'Exchange neighbors without copying their values.', 'An odd final node stays put. The last full pair may change tail.', 'O(n)'),
};
export type Method = keyof typeof lessons;
export type ListTopicId = `linked-list/${ListKind}/${Method}`;

export const listGroups = (['singly', 'doubly'] as const).map(kind => {
  const doubly = kind === 'doubly';
  const methods = (Object.keys(lessons) as Method[]).filter(method => doubly
    ? !['printList', 'hasloop', 'BinaryToDecimal'].includes(method)
    : !['printForward', 'printBackward'].includes(method));
  return {
    id: kind,
    title: doubly ? 'Doubly Linked List' : 'Singly Linked List',
    intro: doubly ? 'Each node links forward with next and backward with prev.' : 'Follow next from head to tail, one node at a time.',
    topics: methods.map(method => {
      const lesson = lessons[method];
      const time = doubly && method === 'removelast' ? 'O(1)' : lesson.time;
      return {
        ...lesson, method, id: `linked-list/${kind}/${method}` as const,
        title: method === 'representation' ? 'Representation' : method + '()',
        complexity: time + ' · ' + (method === 'representation' ? 'O(n) storage' : 'O(1) extra space'),
      };
    }),
  };
});
export type ListGroup = typeof listGroups[number];
export const listTopics = listGroups.flatMap(group => group.topics);

export function fields(method: Method) {
  switch (method) {
    case 'append': case 'prepend': return ['Value'];
    case 'insert': case 'set': return ['Index', 'Value'];
    case 'get': case 'remove': return ['Index'];
    case 'FindKNodeFromEnd': return ['k'];
    case 'reverseBetween': return ['Start', 'End'];
    case 'partitionList': return ['Pivot'];
    case 'hasloop': return ['Loop target'];
    default: return [];
  }
}
