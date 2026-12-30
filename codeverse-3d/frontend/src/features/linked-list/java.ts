import type { Method } from './topics';

// A tagged line can be visited many times by the walkthrough. Tags are removed before display and copy.
export function javaExample(doubly: boolean, method: Method, values: number[], args: number[]) {
  const name = doubly ? 'DoublyLinkedList' : 'linkedlist';
  const forward = doubly ? 'printForward' : 'printList';
  const backward = method === 'printBackward';
  const steps = new Map<string, number>();
  const lines: string[] = [];
  function add(source: string) {
    for (const raw of source.split('\n')) {
      const [code, key] = raw.split(' //@');
      if (key) steps.set(key, lines.length + 1);
      lines.push(code.trimEnd());
    }
  }

  add(`class ${name} {
    private Node head, tail;
    private int length;

    class Node {
        int value;
        Node next;${doubly ? '\n        Node prev;' : ''}

        Node(int value) {
            this.value = value; //@node
        }

        public String toString() {
            return Integer.toString(value);
        }
    }

    public ${name}() {} //@empty

    public ${name}(int value) {
        Node newNode = new Node(value); //@first
        head = newNode; //@firstHead
        tail = newNode; //@firstTail
        length = 1; //@firstLength
    }

    public void append(int value) {
        Node item = new Node(value); //@append
        if (tail == null) {
            head = item; //@appendHead
        } else {${doubly ? '\n            item.prev = tail; //@appendPrev' : ''}
            tail.next = item; //@appendNext
        }
        tail = item; //@appendTail
        length++; //@appendLength
    }`);

  if (method === 'prepend' || method === 'insert') add(`
    public void prepend(int value) {
        Node item = new Node(value); //@prepend
        item.next = head; //@prependNext
        if (head == null) {
            tail = item; //@prependTail
        }${doubly ? ' else {\n            head.prev = item; //@prependPrev\n        }' : ''}
        head = item; //@prependHead
        length++; //@prependLength
    }`);

  if (['get', 'set', 'insert', 'remove', 'reverseBetween'].includes(method)) add(`
    public Node get(int index) {
        if (index < 0 || index >= length) return null; //@invalidGet
        Node current = head; //@get
        for (int i = 0; i < index; i++) {
            current = current.next; //@walk
        }
        return current; //@found
    }`);

  if (['remove', 'removefirst', 'removelast', 'RemoveDuplicates'].includes(method)) add(`
    private Node unlink(Node previous, Node current) {
        Node next = current.next; //@save
        if (previous == null) head = next; //@unlinkHead
        else previous.next = next; //@unlinkNext
        if (next == null) tail = previous; //@unlinkTail${doubly ? '\n        else next.prev = previous; //@unlinkPrev' : ''}
        current.next = null; //@detachNext${doubly ? '\n        current.prev = null; //@detachPrev' : ''}
        length--; //@shorter
        return current; //@removed
    }`);

  if (method === 'reverseBetween' || method === 'swapPairs') add(`
    // Move current.next to the start of a range after previous.
    private void moveFirst(Node previous, Node current) {
        Node moving = current.next; //@moving
        Node first = previous == null ? head : previous.next; //@range
        current.next = moving.next; //@bypass
        if (current.next == null) tail = current; //@rangeTail${doubly ? '\n        else current.next.prev = current; //@backfill' : ''}
        moving.next = first; //@moveNext${doubly ? '\n        first.prev = moving; //@firstPrev\n        moving.prev = previous; //@movePrev' : ''}
        if (previous == null) head = moving; //@rangeHead
        else previous.next = moving; //@rangeLink
    }`);

  if (method === 'printAll' || method === forward || backward) add(`
    public void ${backward ? 'printBackward' : forward}() {
        Node current = ${backward ? 'tail' : 'head'}; //@print
        while (current != null) {
            System.out.println(current.value); //@printValue
            current = current.${backward ? 'prev' : 'next'}; //@printMove
        }
    }`);

  const methods: Partial<Record<Method, string>> = {
    getHead: `public Node getHead() {
        return head; //@read
    }`,
    getTail: `public Node getTail() {
        return tail; //@read
    }`,
    getLength: `public int getLength() {
        return length; //@read
    }`,
    printAll: `public void printAll() {
        System.out.println("Head: " + head); //@printHead
        System.out.println("Tail: " + tail); //@printTail
        System.out.println("Length: " + length); //@printLength
        System.out.println("Linked List:"); //@printTitle
        if (length == 0) System.out.println("empty"); //@printEmpty
        else ${forward}();
    }`,
    set: `public boolean set(int index, int value) {
        Node current = get(index);
        if (current == null) return false; //@setFail
        current.value = value; //@set
        return true; //@setDone
    }`,
    insert: `public boolean insert(int index, int value) {
        if (index < 0 || index > length) return false; //@invalidInsert
        if (index == 0) prepend(value); //@atHead
        else if (index == length) append(value); //@atTail
        else {
            Node previous = get(index - 1);
            Node item = new Node(value); //@insert
            item.next = previous.next; //@insertNext${doubly ? '\n            item.prev = previous; //@insertPrev\n            item.next.prev = item; //@successorPrev' : ''}
            previous.next = item; //@insertLink
            length++; //@insertLength
        }
        return true; //@insertDone
    }`,
    removefirst: `public Node removefirst() {
        if (head == null) return null; //@none
        return unlink(null, head); //@remove
    }`,
    removelast: `public Node removelast() {
        if (tail == null) return null; //@none${doubly ? `
        return unlink(tail.prev, tail); //@remove` : `
        Node previous = null;
        Node current = head; //@last
        while (current.next != null) {
            previous = current; //@lastPrev
            current = current.next; //@lastNext
        }
        return unlink(previous, current); //@remove`}
    }`,
    remove: `public Node remove(int index) {
        if (index < 0 || index >= length) return null; //@invalidRemove
        Node previous = index == 0 ? null : get(index - 1); //@before
        return unlink(previous, previous == null ? head : previous.next); //@remove
    }`,
    makeEmpty: `public void makeEmpty() {
        head = null; //@clearHead
        tail = null; //@clearTail
        length = 0; //@clear
    }`,
    reverse: `public void reverse() {
        Node current = head; //@reverse
        Node previous = null;
        while (current != null) {
            Node next = current.next; //@next
            current.next = previous; //@reverseNext${doubly ? '\n            current.prev = next; //@reversePrev' : ''}
            previous = current; //@reversePrevious
            current = next; //@reverseCurrent
        }
        tail = head; //@reverseTail
        head = previous; //@reverseHead
    }`,
    hasloop: `public boolean hasloop() {
        Node slow = head, fast = head; //@pointers
        while (fast != null && fast.next != null) {
            slow = slow.next; //@slow
            fast = fast.next.next; //@fast
            if (slow == fast) return true; //@meeting
        }
        return false; //@acyclic
    }`,
    FindMiddleNode: `public Node FindMiddleNode() {
        Node slow = head, fast = head; //@pointers
        while (fast != null && fast.next != null) {
            slow = slow.next; //@slow
            fast = fast.next.next; //@fast
        }
        return slow; //@middle
    }`,
    FindKNodeFromEnd: `public Node FindKNodeFromEnd(int k) {
        if (k <= 0 || k > length) return null; //@invalidK
        Node slow = head, fast = head; //@pointers
        for (int i = 1; i < k; i++) {
            fast = fast.next; //@lead
        }
        while (fast.next != null) {
            fast = fast.next; //@advance
            slow = slow.next; //@follow
        }
        return slow; //@kth
    }`,
    RemoveDuplicates: `public void RemoveDuplicates() {
        Node current = head; //@duplicates
        while (current != null) {
            Node runner = current; //@runner
            while (runner.next != null) {
                if (runner.next.value == current.value) { //@compare
                    unlink(runner, runner.next); //@duplicate
                } else {
                    runner = runner.next; //@skip
                }
            }
            current = current.next; //@unique
        }
    }`,
    BinaryToDecimal: `public int BinaryToDecimal() {
        int total = 0; //@zero
        for (Node current = head; current != null; current = current.next) { //@bit
            if (current.value != 0 && current.value != 1)
                throw new IllegalArgumentException("Use only 0 or 1");
            total = Math.addExact(Math.multiplyExact(total, 2), current.value); //@double
        }
        return total; //@decimal
    }`,
    partitionList: `public void partitionList(int k) {
        Node low = null, high = null; //@groups
        Node smallTail = null, largeTail = null;
        Node current = head;
        while (current != null) {
            Node next = current.next; //@partitionNext
            current.next = null; //@split
            if (current.value < k) { //@test${doubly ? '\n                current.prev = smallTail; //@lowPrev' : ''}
                if (low == null) low = current; //@low
                else smallTail.next = current; //@lowNext
                smallTail = current; //@lowTail
            } else {${doubly ? '\n                current.prev = largeTail; //@highPrev' : ''}
                if (high == null) high = current; //@high
                else largeTail.next = current; //@highNext
                largeTail = current; //@highTail
            }
            current = next; //@resume
        }
        if (smallTail != null) smallTail.next = high; //@join${doubly ? '\n        if (high != null) high.prev = smallTail; //@joinPrev' : ''}
        head = low == null ? high : low; //@groupHead
        tail = largeTail == null ? smallTail : largeTail; //@groupTail
    }`,
    reverseBetween: `public void reverseBetween(int startindex, int endindex) {
        if (startindex < 0 || endindex >= length || startindex >= endindex) return; //@invalidRange
        Node previous = startindex == 0 ? null : get(startindex - 1); //@rangeBefore
        Node current = previous == null ? head : previous.next; //@start
        for (int i = startindex; i < endindex; i++) {
            moveFirst(previous, current); //@move
        }
    }`,
    swapPairs: `public void swapPairs() {
        Node previous = null, first = head; //@pair
        while (first != null && first.next != null) { //@pairTest
            moveFirst(previous, first); //@move
            previous = first; //@pairPrev
            first = first.next; //@pairNext
        }
    }`,
  };
  if (methods[method]) add('\n    ' + methods[method]);

  const prints = method.startsWith('print');
  const returns = ['getHead', 'getTail', 'getLength', 'get', 'set', 'insert', 'removefirst', 'removelast',
    'remove', 'hasloop', 'FindMiddleNode', 'FindKNodeFromEnd', 'BinaryToDecimal'].includes(method);
  const call = `list.${method}(${method === 'hasloop' ? '' : args.join(', ')})`;
  const syntax = method === 'representation' ? `new ${name}(${values.slice(0, 1)})` : call;
  if (!returns && !prints) add(`
    public String toString() {
        StringBuilder out = new StringBuilder("[");
        for (Node n = head; n != null; n = n.next) {
            if (n != head) out.append(", ");
            out.append(n.value);
        }
        return out.append("]").toString();
    }`);

  add(`
    public static void main(String[] args) {
        ${name} list = new ${name}(${values.slice(0, 1)}); //@build`);
  for (const value of values.slice(1)) add(`        list.append(${value});`);
  if (method === 'hasloop' && args[0] >= 0) add(`        Node target = list.head;
        for (int i = 0; i < ${args[0]}; i++) target = target.next;
        list.tail.next = target; //@cycle`);
  if (method !== 'representation') add(`        ${returns ? 'System.out.println(' + call + ')' : call}; //@call`);
  if (!returns && !prints) add('        System.out.println(list); //@output');
  add('    }\n}');
  return { sample: lines.join('\n'), syntax, steps, returns, prints };
}
