import { readInteger } from '../../simulation/arrayOperations';
import { charArrayStackJava } from '../arrayStackJava';
import { applicationStack, javaText, trace } from './trace';

const operand = /^[A-Za-z][A-Za-z0-9_]*$|^[0-9]+$/;
const precedence: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
const maxTokens = 24;

function infixTokens(raw: string) {
  const text = raw.trim();
  const tokens: string[] = [];
  const tokenizer = /\s*([A-Za-z][A-Za-z0-9_]*|[0-9]+|[()+*\/^\-])/y;
  let depth = 0;
  let needsOperand = true;
  let index = 0;
  while (index < text.length) {
    tokenizer.lastIndex = index;
    const token = tokenizer.exec(text)?.[1];
    if (!token) throw new Error(`Unsupported token near ${JSON.stringify(text.slice(index).trim().slice(0, 12))}.`);
    index = tokenizer.lastIndex;
    tokens.push(token);
    if (tokens.length > maxTokens) throw new Error(`Use at most ${maxTokens} tokens.`);

    if (token === '(') {
      if (!needsOperand) throw new Error('Put an operator before the opening parenthesis.');
      depth++;
    } else if (token === ')') {
      if (!depth) throw new Error('A closing parenthesis has no matching opening parenthesis.');
      if (needsOperand) throw new Error('Put an operand before the closing parenthesis.');
      depth--;
    } else if (operand.test(token)) {
      if (!needsOperand) throw new Error(`Add an operator before ${token}.`);
      needsOperand = false;
    } else {
      if (needsOperand) throw new Error(`Add an operand before ${token}. Use binary operators in infix input.`);
      needsOperand = true;
    }
  }
  if (depth) throw new Error('Close every opening parenthesis.');
  if (needsOperand) throw new Error('Enter an expression that ends with an operand or a closing parenthesis.');
  return tokens;
}

export function convertInfix(raw: string, prefix: boolean) {
  const tokens = infixTokens(raw);
  const operators = applicationStack<string>('Operators', tokens.length);
  const output: string[] = [];
  const open = prefix ? ')' : '(';
  const close = prefix ? '(' : ')';
  const separator = tokens.every((token) => token.length === 1) ? '' : ' ';
  const run = trace(tokens, [operators], charArrayStackJava);
  const code = run.code;
  const start = code(
    `String[] tokens = {${tokens.map(javaText).join(', ')}};`,
    'ArrayStack operators = new ArrayStack(tokens.length);',
  );
  code(
    'java.util.List<String> output = new java.util.ArrayList<>();',
    'java.util.function.IntUnaryOperator precedence = op ->',
    "    op == '^' ? 3 : (op == '+' || op == '-') ? 1 : 2;",
    `char open = '${open}', close = '${close}';`,
  );
  code(prefix ? 'for (int i = tokens.length - 1; i >= 0; i--) {' : 'for (int i = 0; i < tokens.length; i++) {');
  const scan = code('    String token = tokens[i];');
  code('    char symbol = token.charAt(0);');
  const copy = code('    if (token.matches("[A-Za-z][A-Za-z0-9_]*|[0-9]+")) {', '        output.add(token);');
  const group = code('    } else if (symbol == open) {', '        operators.push(symbol);');
  const inspectGroup = code('    } else if (symbol == close) {', '        while (operators.peek() != open) {');
  const closeGroup = code('            output.add(String.valueOf(operators.pop()));');
  const discard = code('        }', '        operators.pop();');
  const compare = code('    } else {', '        while (!operators.isEmpty()) {', '            char previous = operators.peek();');
  code('            if (previous == open) break;',
    '            int waiting = precedence.applyAsInt(previous);',
    '            int incoming = precedence.applyAsInt(symbol);',
    `            if (waiting < incoming || (waiting == incoming && symbol ${prefix ? '!=' : '=='} '^')) break;`);
  const release = code('            output.add(String.valueOf(operators.pop()));');
  const push = code('        }', '        operators.push(symbol);');
  const drain = code('    }', '}', 'while (!operators.isEmpty()) output.add(String.valueOf(operators.pop()));');
  const reverse = prefix ? code('java.util.Collections.reverse(output);') : undefined;
  const print = code(`System.out.println(String.join("${separator}", output));`);

  function add(line: number, title: string, explanation: string, active?: number, result?: string) {
    run.add(line, title, explanation, output.join(separator), { active, result });
  }
  add(start, 'Start with an empty operator stack', prefix
    ? 'Scan from right to left. Build an intermediate output and reverse it at the end.'
    : 'Scan from left to right. Send each operand directly to the output.');
  for (let offset = 0; offset < tokens.length; offset++) {
    const index = prefix ? tokens.length - 1 - offset : offset;
    const token = tokens[index];
    add(scan, 'Scan the next token', `Read ${token}.`, index);
    if (operand.test(token)) {
      output.push(token);
      add(copy, 'Append an operand', `Put ${token} in the output.`, index);
    } else if (token === open) {
      operators.push(token);
      add(group, 'Start a group', `Push ${token} as a marker for the current group.`, index);
    } else if (token === close) {
      while (true) {
        const previous = operators.peek();
        add(inspectGroup, 'Peek at the group', previous === open ? `${open} marks the start of this group.`
          : `${previous} is still waiting to leave this group.`, index);
        if (previous === open) break;
        operators.pop();
        output.push(previous);
        add(closeGroup, 'Finish the group', `Pop ${previous} into the output.`, index);
      }
      operators.pop();
      add(discard, 'Remove the group marker', `The parentheses have done their job. Pop ${open}.`, index);
    } else {
      while (!operators.isEmpty()) {
        const previous = operators.peek();
        if (previous === open) {
          add(compare, 'Peek at the group marker', `Keep ${open} on the stack until the group is closed.`, index);
          break;
        }
        const equalAndPop = prefix ? token === '^' : token !== '^';
        const shouldPop = precedence[previous] > precedence[token] ||
          (precedence[previous] === precedence[token] && equalAndPop);
        add(compare, 'Compare operator precedence', precedence[previous] === precedence[token]
          ? `${previous} and ${token} have equal precedence. Associativity tells us to ${shouldPop ? 'pop' : 'keep'} ${previous}.`
          : `${previous} has ${shouldPop ? 'higher' : 'lower'} precedence than ${token}.`, index);
        if (!shouldPop) break;
        output.push(operators.pop());
        add(release, 'Append an operator', `Pop ${previous} into the output.`, index);
      }
      operators.push(token);
      add(push, 'Push the current operator', `Keep ${token} on the stack until its operands are ready.`, index);
    }
  }
  while (!operators.isEmpty()) {
    const previous = operators.pop();
    output.push(previous);
    add(drain, 'Empty the operator stack', `Append the remaining operator ${previous}.`);
  }
  if (reverse !== undefined) {
    output.reverse();
    add(reverse, 'Reverse the intermediate output', 'Reversing puts each operator ahead of its operands.');
  }
  add(print, prefix ? 'Prefix expression' : 'Postfix expression', 'All tokens are now in their final order.', undefined, output.join(separator));
  return run.demo();
}

function evaluationTokens(raw: string) {
  const text = raw.trim();
  if (!text) throw new Error('Enter a space-separated expression.');
  const tokens = text.split(/\s+/);
  if (tokens.length > maxTokens) throw new Error(`Use at most ${maxTokens} tokens.`);
  for (const token of tokens) {
    if (!['+', '-', '*', '/'].includes(token) && readInteger(token) === null) {
      throw new Error(`Invalid token ${JSON.stringify(token)}. Use signed Java integers and + - * /, separated by spaces.`);
    }
  }
  return tokens;
}

export function evaluateExpression(raw: string, prefix: boolean) {
  const tokens = evaluationTokens(raw);
  const values = applicationStack<number>('Operands', tokens.length);
  let output = '';
  const run = trace(tokens, [values]);
  const code = run.code;
  const start = code(`String[] tokens = {${tokens.map(javaText).join(', ')}};`,
    'ArrayStack values = new ArrayStack(tokens.length);');
  code('String error = null;');
  const scan = code(prefix ? 'for (int i = tokens.length - 1; i >= 0; i--) {' : 'for (int i = 0; i < tokens.length; i++) {',
    '    String token = tokens[i];');
  const push = code('    if (token.matches("[+-]?[0-9]+")) {', '        values.push(Integer.parseInt(token));');
  const enough = code('        continue;', '    }', '    if (values.size() < 2) {');
  code('        error = "Insufficient operands.";', '        break;', '    }');
  const first = code(`    int ${prefix ? 'left' : 'right'} = values.pop();`);
  const second = code(`    int ${prefix ? 'right' : 'left'} = values.pop();`);
  const zero = code('    if (token.equals("/") && right == 0) {');
  code('        error = "Division by zero.";', '        break;', '    }', '    try {');
  code('        int result = switch (token) {');
  const calculationLines: Record<string, number> = {
    '+': code('            case "+" -> Math.addExact(left, right);'),
    '-': code('            case "-" -> Math.subtractExact(left, right);'),
    '*': code('            case "*" -> Math.multiplyExact(left, right);'),
    '/': code('            default -> {',
      '                if (left == Integer.MIN_VALUE && right == -1) throw new ArithmeticException();',
      '                yield left / right;'),
  };
  code('            }', '        };');
  const save = code('        values.push(result);');
  const overflow = code('    } catch (ArithmeticException ex) {', '        error = "Integer overflow.";');
  const remaining = code('        break;', '    }', '}', 'if (error == null && values.size() != 1) error = "Too many operands.";');
  const print = code('System.out.println(error == null ? String.valueOf(values.peek()) : error);');

  function add(line: number, title: string, explanation: string, active?: number, result?: string) {
    run.add(line, title, explanation, output, { active, result });
  }
  function stop(line: number, result: string, explanation: string, index?: number) {
    output = '';
    add(line, 'Expression stopped', explanation, index, result);
    return run.demo(true);
  }
  add(start, 'Start with an empty operand stack', `Scan from ${prefix ? 'right to left' : 'left to right'}.`);
  for (let offset = 0; offset < tokens.length; offset++) {
    const index = prefix ? tokens.length - 1 - offset : offset;
    const token = tokens[index];
    const number = readInteger(token);
    add(scan, 'Scan the next token', `Read ${token}.`, index);
    if (number !== null) {
      values.push(number);
      add(push, 'Push an operand', `Put ${number} on top.`, index);
      continue;
    }
    if (values.size() < 2) return stop(enough, 'Insufficient operands.', `Operator ${token} needs two operands. The stack has ${values.size()}.`, index);
    const firstValue = values.pop();
    add(first, 'Pop the first operand', `Pop ${firstValue} as the ${prefix ? 'left' : 'right'} operand.`, index);
    const secondValue = values.pop();
    add(second, 'Pop the second operand', `Pop ${secondValue} as the ${prefix ? 'right' : 'left'} operand.`, index);
    const [left, right] = prefix ? [firstValue, secondValue] : [secondValue, firstValue];
    if (token === '/' && right === 0) return stop(zero, 'Division by zero.', `${left} / 0 is undefined.`, index);
    const result = token === '+' ? left + right : token === '-' ? left - right :
      token === '*' ? left * right : Math.trunc(left / right);
    if (result < -2147483648 || result > 2147483647) {
      return stop(overflow, 'Integer overflow.', `${left} ${token} ${right} is outside the Java int range.`, index);
    }
    output = `${left} ${token} ${right} = ${result}`;
    add(calculationLines[token], 'Calculate in operand order', token === '/' ? 'Divide left by right and truncate toward zero.' : 'Apply the operator to the left and right operands.', index);
    values.push(result);
    add(save, 'Push the result', `Save ${result} for the next operation.`, index);
  }
  if (values.size() !== 1) return stop(remaining, 'Too many operands.', `A complete expression leaves one value. The stack still holds ${values.size()}.`);
  output = String(values.peek());
  add(print, 'Read the final value', 'Use peek() to read the result from the top slot.', undefined, output);
  return run.demo();
}
