import type { TopicGuide } from '../../arrays-and-strings/course';

export const applicationsTitle = 'Applications of Stack';

const conversionInput = 'Up to 24 tokens. Use names or unsigned integers, parentheses, and + - * / ^. Use binary operators.';
const evaluationInput = 'Up to 24 space-separated tokens. Use signed Java integers and + - * /. Division truncates toward zero.';

export const applicationTopics = [
  {
    id: 'infix-postfix', title: 'Infix to Postfix Conversion', keywords: 'shunting yard precedence power associativity parentheses',
    theory: 'Infix puts operators between operands. Postfix puts them after their operands. A char[] holds the waiting operators and group markers.',
    use: 'Prepare an expression for a calculator or interpreter that evaluates a stack of operands.',
    tip: 'Operands are names or numbers. ^ has highest precedence and groups right to left. * and / come next, then + and −. Those four group left to right. Parentheses group an expression first.',
    stackUsage: 'Use push() to save operators, peek() to check precedence or a group marker, and pop() to send an operator to the output.',
    complexity: 'O(n) stack operations and O(n) extra space for n tokens.',
    format: conversionInput, example: '(A+B)*C',
    practice: 'Predict the postfix form of A+B*C. Which operator leaves the stack first?', exercise: 'A+B*C',
  },
  {
    id: 'infix-prefix', title: 'Infix to Prefix Conversion', keywords: 'polish notation precedence power associativity parentheses',
    theory: 'Prefix puts the operator before its operands. Scan from right to left, hold operators in a char[] stack, and reverse the intermediate output.',
    use: 'Write expression trees as token sequences that can be evaluated without parentheses.',
    tip: 'From the right, ) opens a group. On equal precedence, pop ^, which groups right to left. Keep +, −, *, and / on the stack for left-to-right grouping.',
    stackUsage: 'Use push() to save an operator or group marker, peek() to examine the top during the reverse scan, and pop() to append a waiting operator.',
    complexity: 'O(n) stack operations and O(n) extra space for n tokens, including reversing the output.',
    format: conversionInput, example: '(A+B)*C',
    practice: 'Convert A-B-C to prefix. Decide which subtraction happens first.', exercise: 'A-B-C',
  },
  {
    id: 'postfix-evaluation', title: 'Postfix Evaluation', keywords: 'reverse polish notation arithmetic operand order divide',
    theory: 'Scan left to right and push numbers onto an ArrayStack. At an operator, pop the right operand first and the left operand second, then push the result.',
    use: 'Evaluate expressions in calculators that accept reverse Polish notation.',
    tip: 'For 9 4 -, pop 4 and then 9. Compute 9 − 4.',
    stackUsage: 'Use push() for numbers and intermediate results. Use pop() for the right operand and then the left. Use peek() to read the final result.',
    complexity: 'O(n) stack operations and O(n) extra space for n tokens.',
    format: evaluationInput, example: '5 3 + 2 *',
    practice: 'Evaluate 20 3 - 4 /. Write out the operands in the order they are popped.', exercise: '20 3 - 4 /',
  },
  {
    id: 'prefix-evaluation', title: 'Prefix Evaluation', keywords: 'polish notation right to left arithmetic operand order divide',
    theory: 'Scan right to left and push numbers onto an ArrayStack. At an operator, the first pop gives the left operand, and the second gives the right operand.',
    use: 'Evaluate prefix notation with a stack, such as a serialized arithmetic expression tree.',
    tip: 'For - 9 4, read 4 and then 9. The first pop gives 9, so compute 9 − 4.',
    stackUsage: 'Use push() for numbers and intermediate results. Use pop() for the left operand and then the right. Use peek() to read the final result.',
    complexity: 'O(n) stack operations and O(n) extra space for n tokens.',
    format: evaluationInput, example: '* + 5 3 2',
    practice: 'Evaluate / - 20 3 4. Predict the two values popped for division.', exercise: '/ - 20 3 4',
  },
  {
    id: 'balanced-parentheses', title: 'Balanced Parentheses', keywords: 'brackets braces matching validation',
    theory: 'Save opening brackets in a char[] stack. Each closing bracket must match the most recent opening bracket still on the stack.',
    use: 'Validate nested groups in source code, markup, and expressions.',
    tip: 'The types and nesting order must match. An empty stack at the end means every opening bracket was closed.',
    stackUsage: 'Use push() to save an opening bracket, peek() to compare it with the next closing bracket, and pop() to remove a matched opening bracket.',
    complexity: 'O(n) time and O(n) extra space for n brackets.',
    format: 'Use up to 24 brackets from (), {}, and []. Spaces are ignored.', example: '{[()]}',
    practice: 'Find the first mismatch in ([)]. What closing bracket did the stack expect?', exercise: '([)]',
  },
  {
    id: 'string-reversal', title: 'String Reversal', keywords: 'reverse text characters last in first out unicode',
    theory: 'Push each Unicode code point as an int onto an ArrayStack. Popping returns the code points in reverse order.',
    use: 'See how LIFO reverses a sequence, one character at a time.',
    tip: 'This demo reverses Unicode code points. Some visible characters, such as letters with a combining mark, use more than one code point.',
    stackUsage: 'Use push() to save each code point and pop() to append it in reverse order. peek() can preview the next code point before removing it.',
    complexity: 'O(n) time and O(n) extra space for n code points.',
    format: 'Enter up to 20 Unicode code points. Spaces are kept.', example: 'STACK',
    practice: 'Predict the reversal of CODE and the first character that will be popped.', exercise: 'CODE',
  },
  {
    id: 'undo-redo', title: 'Undo and Redo', keywords: 'two stacks editor history text',
    theory: 'Two String[] stacks store text versions. Undo moves the current text onto Redo and restores the last saved version. Redo moves it back in the opposite direction.',
    use: 'Let people step back and forward through changes in an editor.',
    tip: 'A new edit clears redo history because it starts a new sequence of changes.',
    stackUsage: 'Use push() to save the current text and pop() to restore a saved version. peek() can preview that version while keeping it on the stack.',
    complexity: 'O(1) per version transfer. Clearing r redo entries takes O(r). Two stacks use O(n) slots for n actions.',
    format: 'Enter up to 28 Unicode code points per edit. Apply text replaces the current text.', example: '',
    practice: 'Apply A, apply AB, undo, then apply AX. Try Redo and check which text remains.', exercise: '',
  },
  {
    id: 'next-greater', title: 'Next Greater Element', keywords: 'monotonic stack nearest strictly larger array',
    theory: 'Keep pending indexes in an ArrayStack. When a greater value arrives, pop each smaller value’s index. The values represented by the pending indexes stay in non-increasing order.',
    use: 'Find the next greater reading, such as the next warmer day, without scanning ahead from each element.',
    tip: 'Equal values stay on the stack. Compare the original input values using the indexes stored in the stack.',
    stackUsage: 'Use push() to save a pending index, peek() to compare its input value with the current one, and pop() to remove the index once its answer is found.',
    complexity: 'O(n) time and O(n) extra space. Each index is pushed and popped at most once.',
    format: 'Enter 1–12 comma-separated Java integers. A result of -1 means no greater value exists to the right.', example: '4, 5, 2, 10, 8',
    practice: 'Find the next greater values for 2, 2, 3, 1. Should an equal value count?', exercise: '2, 2, 3, 1',
  },
] as const satisfies readonly (TopicGuide & {
  id: string; title: string; keywords: string; format: string; example: string; practice: string; exercise: string;
  stackUsage: string; complexity: string;
})[];

export type Application = typeof applicationTopics[number]['id'];
