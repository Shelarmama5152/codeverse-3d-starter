import { choice, jstr, numberField, program, textField, walk, type Lesson, type Trace } from './model';

const score = numberField('n', 'Score', 72, 0, 100);
const name = textField('name', 'Name', 'Asha', 12);
const value = numberField('n', 'Value', 12);

export const basics: Lesson[] = [
  {
    section: '1.1', slug: 'runtime', title: 'Java, JDK, JRE and JVM', diagram: 'runtime',
    theory: 'Java is statically typed, object-oriented and garbage-collected. The compiler produces portable bytecode. A Java Virtual Machine (JVM) runs it on a particular platform. The Java Runtime Environment (JRE) combines the JVM with libraries. The Java Development Kit (JDK) adds tools such as javac.',
    syntax: 'javac Demo.java → java Demo', mistake: 'The diagram shows roles. Modern JDKs can bundle a runtime without a separate JRE installation.',
    practice: 'Which component would you need to turn edited source into bytecode?',
    fields: [textField('text', 'Greeting', 'Hello, Java!')],
    build: ({ text }) => walk(program(`System.out.println(${jstr(text)});`), text, ['JDK', 'JRE', 'JVM'],
      ['class Demo', 0, 'Save the class in Demo.java. The JDK compiler checks types and generates Demo.class.', ['javac', 'Libraries', 'Bytecode']],
      ['void main', 1, 'The java launcher starts the runtime and loads the main class.', ['Demo.class', 'Load class', 'Bytecode']],
      ['println', 2, 'The JVM executes main and calls the library method println to write the greeting.', ['Demo.class', 'System.out', 'Execute']]),
  },
  {
    section: '1.1', slug: 'compile', title: 'Compile and run',
    theory: 'Install a JDK and add its bin directory to PATH. A source file is plain text. Compilation checks it before the runtime can load its bytecode.',
    syntax: 'javac -version · java -version', mistake: 'Run java Demo from the class path root. The class name has no .class suffix.',
    practice: 'Edit the message. Which command must you repeat before launching the class again?',
    fields: [textField('text', 'Console text', 'Ready')],
    build: ({ text }) => walk(program(`System.out.println(${jstr(text)});`), text, ['Demo.java', 'Demo.class', 'JVM'],
      ['class Demo', 0, 'Save Demo.java in a working folder and open a terminal there.'],
      ['void main', 1, 'Run javac Demo.java. Bytecode is stored in Demo.class.'],
      ['println', 2, 'Run java Demo. The launcher invokes the static main entry point.']),
  },
  {
    section: '1.2', slug: 'objects', title: 'Classes and objects', diagram: 'tree',
    theory: 'A class defines fields for state and methods for behavior. An object is one instance. The dot operator selects a member on that instance.',
    syntax: 'Demo a = new Demo(); a.points = 5;', mistake: 'Assigning a second reference to a creates an alias. Use new for independent objects.',
    practice: 'What would b.points contain if b referred to a?', fields: [value],
    build: ({ n }) => walk(program(`Demo a = new Demo();
Demo b = new Demo();
a.points = ${+n};
System.out.println(a.read() + ", " + b.read());`, 'int points;\nint read() { return points; }'), +n + ', 0', ['Demo', 'Object a', 'Object b'],
      ['int points', 0, 'The class declares an integer field. Each instance starts with zero.'],
      ['Demo a', 1, 'Allocate the first instance.', ['points', '0', '—']],
      ['Demo b', 2, 'Create a separate instance.', ['points', '0', '0']],
      ['a.points', 1, 'Only the first field changes.', ['points', String(+n), '0']],
      ['println', 2, 'Both calls read their own receiver’s field.', ['read()', String(+n), '0']]),
  },
  {
    section: '1.3', slug: 'types', title: 'Tokens and data types', diagram: 'memory',
    theory: 'Tokens include keywords, identifiers, literals, operators and separators. Primitive types are byte, short, int, long, float, double, char and boolean. A reference such as String points to an object.',
    syntax: 'int count = 3;', mistake: 'A char uses single quotes. A String uses double quotes.',
    practice: 'Identify the five tokens in the count declaration.', fields: [value],
    build: ({ n }) => walk(program(`int count = ${+n};
char grade = 'A';
boolean positive = count > 0;
System.out.println(grade + " " + positive);`), 'A ' + (+n > 0), ['int', 'char', 'boolean'],
      ['int count', 0, 'int is the keyword, count the identifier, = the operator and the number a literal. The semicolon ends the statement.', [String(+n)]],
      ['char grade', 1, 'Store one UTF-16 code unit.', [String(+n), 'A']],
      ['boolean positive', 2, 'A comparison produces a boolean.', [String(+n), 'A', String(+n > 0)]],
      ['println', 2, 'The space string makes + concatenate the output.', [String(+n), 'A', String(+n > 0)]]),
  },
  {
    section: '1.3', slug: 'scope', title: 'Variables, constants and scope', diagram: 'memory',
    theory: 'A variable names a storage location. A symbolic constant gives a fixed value a meaningful name. Scope is the region where a name is visible.',
    syntax: 'static final int PASS = 40;', mistake: 'A variable declared inside a block cannot be read after its closing brace.',
    practice: 'Could another method use PASS? Could it use gap?', fields: [score],
    build: ({ n }) => walk(program(`int marks = ${+n};
{
    int gap = marks - PASS;
    System.out.println(gap);
}`, 'static final int PASS = 40;'), String(+n - 40), ['Class', 'Method', 'Block'],
      ['static final', 0, 'PASS belongs to the class and cannot be reassigned.', ['40']],
      ['int marks', 1, 'marks is local to main.', ['40', String(+n)]],
      ['int gap', 2, 'The inner block can see both outer names.', ['40', String(+n), String(+n - 40)]],
      ['println', 2, 'Print the difference while gap is still in scope.', ['40', String(+n), String(+n - 40)]]),
  },
  {
    section: '1.3', slug: 'cast', title: 'Casting and expressions', diagram: 'memory',
    theory: 'An expression produces a value. Arithmetic operators such as + and / compute it, comparisons such as >= produce booleans, and && or || combine conditions. Widening can happen automatically. A narrowing cast can discard information.',
    syntax: 'double half = n / 2.0; int part = (int) half;', mistake: 'With two int operands, division truncates before assignment to double.',
    practice: 'Try −7. Does the cast round down or truncate toward zero?', fields: [numberField('n', 'Dividend', 7)],
    build: ({ n }) => walk(program(`int n = ${+n};
double half = n / 2.0;
int part = (int) half;
System.out.println(part);`), String(Math.trunc(+n / 2)), ['int n', 'double', 'int part'],
      ['int n', 0, 'Assign the integer.', [String(+n)]],
      ['double half', 1, '2.0 promotes the other operand to double.', [String(+n), (+n / 2).toFixed(1)]],
      ['int part', 2, 'Discard the fractional part.', [String(+n), (+n / 2).toFixed(1), String(Math.trunc(+n / 2))]]),
  },
  {
    section: '1.3', slug: 'conditions', title: 'if, else and switch', diagram: 'branch',
    theory: 'An if chooses a path using a boolean expression. A switch selects a matching case. A default handles unmatched inputs.',
    syntax: 'if (marks >= 40) { … } else { … }', mistake: 'Use == for primitive equality. A classic switch case needs break to avoid fall-through.',
    practice: 'Test the boundary scores 39, 40 and 80.', fields: [score, choice('mode', 'Decision', 'if / else', 'switch')],
    build: ({ n, mode }) => {
      const high = +n >= 80, pass = +n >= 40;
      const result = high ? 'Merit' : pass ? 'Pass' : 'Retry';
      const test = mode === 'switch' ? `switch (marks / 40) {
    case 2: result = "Merit"; break;
    case 1: result = "Pass"; break;
    default: result = "Retry";
}` : `if (marks >= 80) result = "Merit";
else if (marks >= 40) result = "Pass";
else result = "Retry";`;
      return walk(program(`int marks = ${+n};
String result;
${test}
System.out.println(result);`), result, ['Score', 'Merit', 'Pass', 'Retry'],
        ['int marks', 0, 'Read the score from 0 to 100.', [String(+n)]],
        [mode === 'switch' ? 'switch' : 'if (marks', 0, mode === 'switch' ? 'Integer division selects case ' + Math.floor(+n / 40) + '.' : 'Test 80 first, then 40 if needed.'],
        ['result = "' + result, high ? 1 : pass ? 2 : 3, 'Take the ' + result + ' path. Only this assignment runs.'],
        ['println', high ? 1 : pass ? 2 : 3, 'Print the selected result.']);
    },
  },
  {
    section: '1.3', slug: 'loops', title: 'Loops and counters', diagram: 'memory',
    theory: 'A for loop groups initialization, a condition and an update. while checks before each iteration. do-while checks after the body, so it runs at least once.',
    syntax: 'for (int i = 1; i <= n; i++)', mistake: 'Check the stopping boundary and always advance the counter.',
    practice: 'Try zero. How many times does the body run?', fields: [numberField('n', 'Last counter', 4, 0, 10)],
    build: ({ n }) => {
      const steps: Trace[] = [['int sum', 2, 'Start with an empty sum.', ['—', '—', '0']]];
      let sum = 0;
      for (let i = 1; i <= +n + 1; i++) {
        steps.push(['for (int', 0, `Test ${i} ≤ ${+n}.`, [String(i), String(i <= +n), String(sum)]]);
        if (i <= +n) {
          sum += i;
          steps.push(['sum +=', 2, `Add ${i} to the sum, then increment i.`, [String(i), 'true', String(sum)]]);
        }
      }
      return walk(program(`int sum = 0;
for (int i = 1; i <= ${+n}; i++) {
    sum += i;
}
System.out.println(sum);`), String(sum), ['Counter', 'Test', 'Sum'], ...steps, ['println', 2, 'The test failed. Print the sum.', ['—', 'false', String(sum)]]);
    },
  },
  {
    section: '1.4', slug: 'arrays', title: 'Arrays', diagram: 'memory',
    theory: 'An array holds a fixed number of values of one component type. Its length field gives the number of slots.',
    syntax: 'int[] a = {4, 8, 12};', mistake: 'Index length is one past the final slot.',
    practice: 'Select the last item. Which index did you use?', fields: [numberField('index', 'Index', 1, 0, 2), value],
    build: ({ index, n }) => {
      const a = ['4', '8', '12'];
      a[+index] = String(+n);
      return walk(program(`int[] a = {4, 8, 12};
a[${+index}] = ${+n};
System.out.println(a[${+index}]);`), String(+n), ['[0]', '[1]', '[2]'],
        ['int[]', 0, 'Allocate three indexed slots.', ['4', '8', '12']],
        [' = ' + (+n) + ';', +index, 'Write to one slot.', a], ['println', +index, 'Read the same index.', a]);
    },
  },
  {
    section: '1.4', slug: 'strings', title: 'String and StringBuffer',
    theory: 'A String is immutable. A StringBuffer is a mutable, synchronized sequence of characters. append changes the buffer in place.',
    syntax: 'new StringBuffer(word).append("!")', mistake: 'Save the result of String.concat if you want the new string.',
    practice: 'Which value changes if you append twice?', fields: [textField('word', 'Word', 'Java', 8)],
    build: ({ word }) => walk(program(`String word = ${jstr(word)};
StringBuffer b = new StringBuffer(word);
b.append("!");
System.out.println(word + " / " + b);`), word + ' / ' + word + '!', ['String', 'Buffer', 'Append'],
      ['String word', 0, 'Bind the original text.', [word]], ['StringBuffer b', 1, 'Copy it into a mutable sequence.', [word, word]],
      ['b.append', 2, 'Only the buffer gains a character.', [word, word + '!', '!']]),
  },
  {
    section: '1.4', slug: 'vector', title: 'Vector and wrapper classes',
    theory: 'Vector is a growable collection with synchronized individual operations. A wrapper such as Integer represents a primitive as an object. Java can box and unbox automatically.',
    syntax: 'Vector<Integer> items = new Vector<>();', mistake: 'Generic type arguments must be reference types. Unboxing null throws NullPointerException.',
    practice: 'Which wrapper corresponds to double?', fields: [value],
    build: ({ n }) => walk(program(`Vector<Integer> items = new Vector<>();
items.add(${+n});
int first = items.get(0);
System.out.println(first);`, '', 'import java.util.Vector;'), String(+n), ['int', 'Integer', 'Vector'],
      ['Vector<Integer>', 2, 'Create a growable collection.'], ['items.add', 1, 'Box the primitive as an Integer and store it.', [String(+n), String(+n), 'size 1']],
      ['int first', 0, 'Read and unbox the first value.', [String(+n), String(+n), 'size 1']]),
  },
  {
    section: '1.5', slug: 'constructors', title: 'Constructors and initialization',
    theory: 'A constructor initializes an object. It shares the class name and has no return type. Java supplies a default no-argument constructor only if none is declared. Different parameter lists overload constructors.',
    syntax: 'Demo() { this(0); } Demo(int n) { this.n = n; }', mistake: 'Writing void before a constructor name declares a method instead.',
    practice: 'What value does the no-argument constructor choose?', fields: [value, choice('kind', 'Constructor', 'With argument', 'No argument')],
    build: ({ n, kind }) => {
      const empty = kind === 'No argument';
      const result = String(empty ? 0 : +n);
      return walk(program(`Demo d = new Demo(${empty ? '' : +n});
System.out.println(d.n);`, `int n;
Demo() { this(0); }
Demo(int n) { this.n = n; }`), result, ['new', 'Constructor', 'Field n'],
        ['Demo d', 0, 'Allocate an instance.'],
        [empty ? 'this(0)' : 'Demo(int', 1, empty ? 'Delegate to the int constructor with zero.' : 'Choose the int overload.'],
        ['this.n', 2, 'Assign the parameter to the instance field.', ['Demo', 'int', result]]);
    },
  },
  {
    section: '1.5', slug: 'methods', title: 'Overloading and nested calls',
    theory: 'A method groups behavior under a name. Overloads have different parameter lists. A nested call supplies the result of one method as input to another.',
    syntax: 'add(add(x), 2)', mistake: 'A different return type alone cannot distinguish overloads.',
    practice: 'Predict the result for x = −3.', fields: [value],
    build: ({ n }) => walk(program(`System.out.println(add(add(${+n}), 2));`, `static int add(int x) { return x + 1; }
static int add(int x, int y) { return x + y; }`), String(+n + 3), ['Call', 'add(x)', 'add(x,y)'],
      ['println', 0, 'Evaluate arguments before the outer call.'], ['add(int x)', 1, 'The inner call adds one.', [String(+n), String(+n + 1)]],
      ['add(int x,', 2, 'Pass that result and 2 to the second overload.', [String(+n), String(+n + 1), String(+n + 3)]]),
  },
  {
    section: '1.5', slug: 'arguments', title: 'Command-line arguments',
    theory: 'The launcher passes command-line arguments into main as an array of strings. A shell groups quoted words into one argument.',
    syntax: 'java Demo Asha', mistake: 'Check args.length before indexing args[0].',
    practice: 'Run java Demo with no arguments. What is the fallback?', fields: [name],
    build: ({ name }) => walk(program(`// Supply one argument: ${jstr(name)}
String who = args.length == 0 ? "Guest" : args[0];
System.out.println("Hi " + who);`), 'Hi ' + name, ['Launcher', 'args[0]', 'Greeting'],
      ['void main', 0, 'Launch Demo with one string argument.'], ['String who', 1, 'The array has one item, so read index zero.', ['java', name]],
      ['println', 2, 'Join the greeting and name.']),
  },
  {
    section: '1.5', slug: 'gc', title: 'Garbage collection', diagram: 'tree',
    theory: 'An object is reachable if a live path from a garbage collection root leads to it. When all strong paths disappear it can become eligible for collection. The JVM controls timing.',
    syntax: 'reference = null;', mistake: 'Clearing one alias does not guarantee the object is unreachable or collected.',
    practice: 'Keep the second reference. Why can the program still read the object?', fields: [choice('alias', 'Second reference', 'Clear', 'Keep')],
    build: ({ alias }) => {
      const clear = alias === 'Clear';
      return walk(program(`Demo a = new Demo();
Demo b = a;
a = null;
${clear ? 'b = null;' : '// Keep b'}
System.out.println(b == null);`), String(clear), ['Object', 'Ref a', 'Ref b'],
        ['Demo a', 1, 'The first reference reaches the object.', ['Live', 'Linked', '—']],
        ['Demo b', 2, 'Both references lead to one object.', ['Live', 'Linked', 'Linked']],
        ['a = null', 1, 'The second reference still reaches it.', ['Live', 'null', 'Linked']],
        [clear ? 'b = null' : 'println', 0, clear ? 'Eligible for collection. Reclamation can happen later.' : 'b is still available for the null check.', [clear ? 'Eligible' : 'Live', 'null', clear ? 'null' : 'Linked']]);
    },
  },
  {
    section: '1.5', slug: 'access', title: 'Access modifiers', diagram: 'packages',
    theory: 'public allows access from other packages. private restricts access to the enclosing class and its nest. Package-private uses no modifier. protected adds subclass access outside the package with receiver restrictions.',
    syntax: 'private int marks; public int read() { return marks; }', mistake: 'There is no package-private keyword. Omit the access modifier.',
    practice: 'Which field could a same-package neighbor access without a getter?',
    build: () => walk(program('Demo d = new Demo();\nSystem.out.println(d.read());', 'private int marks = 82;\nint roll = 5;\nprotected int year = 1;\npublic int read() { return marks; }'), '82', ['Class', 'Package', 'Public API'],
      ['private int', 0, 'Keep the mark inside the class.'], ['int roll', 1, 'Code in the package can read roll.'], ['protected int', 1, 'A subclass can also inherit year.'], ['public int', 2, 'Expose the mark through a public method.']),
  },
];

export const arithmetic = [numberField('a', 'First', 12), choice('op', 'Operation', '+', '-', '*', '/'), numberField('b', 'Second', 3)];
export function calculate(a: number, op: string, b: number) {
  if (op === '/' && b === 0) return 'Zero divisor';
  return String(op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : Math.trunc(a / b));
}
export const calculatorMethod = `static String calc(int a, String op, int b) {
    switch (op) {
        case "+": return String.valueOf(a + b);
        case "-": return String.valueOf(a - b);
        case "*": return String.valueOf(a * b);
        case "/": return b == 0 ? "Zero divisor" : String.valueOf(a / b);
        default: throw new IllegalArgumentException("Unknown operator");
    }
}`;

export const basicLabs: Lesson[] = [
  {
    section: '1', slug: 'calculator', title: 'Calculator', theory: 'Build a four-operation integer calculator that reports division by zero.',
    requirements: 'Two integer operands, a switch and a divisor check.', syntax: 'calc(a, op, b)', mistake: 'Integer division discards the fractional part.',
    practice: 'Add a remainder operation and handle a zero divisor.', fields: arithmetic,
    build: ({ a, b, op }) => walk(program(`System.out.println(calc(${+a}, "${op}", ${+b}));`, calculatorMethod), calculate(+a, op, +b), ['Operands', 'Switch', 'Result'],
      ['println', 0, 'Pass both numbers and the operator.', [a + op + b]], ['switch', 1, 'Select the matching case.'],
      ['case "' + op, 2, 'Return the result or a friendly zero-divisor message.', [a, op, calculate(+a, op, +b)]]),
  },
  {
    section: '1', slug: 'marks', title: 'Array-based marks analyser', diagram: 'memory',
    theory: 'Calculate the total, highest mark and mean in one pass.', requirements: 'Three scores from 0 to 100, an array and a loop.',
    syntax: 'for (int mark : marks)', mistake: 'Divide by a double to keep the fractional average.', practice: 'Track the lowest mark too.',
    fields: [score, numberField('b', 'Score 2', 80, 0, 100), numberField('c', 'Score 3', 91, 0, 100)],
    build: ({ n, b, c }) => {
      const marks = [+n, +b, +c];
      let sum = 0, best = 0;
      const trace: Trace[] = marks.map(mark => {
        sum += mark;
        best = Math.max(best, mark);
        return ['sum +=', 1, 'Add ' + mark + ' and compare it with the highest mark.', [String(mark), String(sum), String(best)]];
      });
      return walk(program(`int[] marks = {${marks.join(', ')}};
int sum = 0, best = 0;
for (int mark : marks) {
    sum += mark; best = Math.max(best, mark);
}
System.out.printf(java.util.Locale.ROOT, "%d %d %.2f%n", sum, best, (double) sum / marks.length);`),
        `${sum} ${best} ${(sum / 3).toFixed(2)}`, ['Mark', 'Total', 'Highest'], ...trace, ['printf', 2, 'Print total, maximum and mean to two decimal places.']);
    },
  },
  {
    section: '1', slug: 'student', title: 'Student record', theory: 'Encapsulate one student’s name and mark and generate a report.',
    requirements: 'A class, private fields, a constructor and a report method.', syntax: 'new Student(name, marks)', mistake: 'Use this to distinguish fields from parameters.',
    practice: 'Add a method that returns whether the student passed.', fields: [name, score],
    build: ({ name, n }) => walk(program(`Student s = new Student(${jstr(name)}, ${+n});
System.out.println(s.report());`, `static class Student {
    private String name;
    private int marks;
    Student(String name, int marks) {
        this.name = name;
        this.marks = marks;
    }
    String report() { return name + " " + marks; }
}`), name + ' ' + (+n), ['Student', 'Fields', 'Report'],
      ['Student s', 0, 'Call the constructor.'], ['this.name', 1, 'Store the name.', ['Student', name]],
      ['this.marks', 1, 'Store the mark.', [name, String(+n)]], ['String report', 2, 'Read both fields to form the report.']),
  },
];
