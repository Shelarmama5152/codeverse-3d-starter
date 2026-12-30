import { choice, numberField, program, walk, type Lesson, type Trace } from './model';

const scheduling = 'This is one possible schedule. Actual scheduling and priorities depend on the JVM and operating system.';
const validation = (n: number) => walk(program(`try {
    validate(${n});
    System.out.println("Accepted");
} catch (InvalidMark e) {
    System.out.println(e.getMessage());
} finally {
    System.out.println("Done");
}`, `static class InvalidMark extends Exception {
    InvalidMark() { super("Out of range"); }
}
static void validate(int n) throws InvalidMark {
    if (n < 0 || n > 100) throw new InvalidMark();
}`), (n < 0 || n > 100 ? 'Out of range' : 'Accepted') + '\nDone', ['try', 'catch', 'finally'],
  ['validate(' + n, 0, 'Call the method inside try. Its throws declaration names the checked exception.'],
  ['if (n', 0, 'Check the range from 0 through 100.', [String(n)]],
  ...(n < 0 || n > 100 ? [
    ['catch (Invalid', 1, 'throw creates an abrupt exit. The matching catch receives InvalidMark.'],
    ['getMessage', 1, 'Read the explanation from the exception.'],
  ] as Trace[] : [['"Accepted"', 0, 'The input passed. Skip catch.'] as Trace]),
  ['"Done"', 2, 'Run the finally block on either path.']);

const counter = (turns: number) => {
  const trace: Trace[] = [['a.start', 0, 'Start two workers with one shared counter.', ['Ready', 'Ready', '0']]];
  for (let i = 0; i < turns; i++) {
    trace.push(['synchronized', 0, 'A enters the synchronized method and holds the counter monitor.', ['Owns lock', 'Ready', String(2*i)]],
      ['synchronized', 1, 'B tries to enter and becomes BLOCKED on this monitor.', ['Owns lock', 'Blocked', String(2*i)]],
      ['value++', 2, 'A increments the count and releases the monitor on return.', ['Exits', 'Blocked', String(2*i+1)]],
      ['value++', 1, 'B acquires the same monitor, increments and exits.', ['Ready', 'Exits', String(2*i+2)]]);
  }
  return walk(program(`Counter c = new Counter();
Runnable job = () -> {
    for (int i = 0; i < ${turns}; i++) c.increment();
};
Thread a = new Thread(job, "A");
Thread b = new Thread(job, "B");
a.start(); b.start();
a.join(); b.join();
System.out.println(c.value);`, `static class Counter {
    int value;
    synchronized void increment() {
        value++;
    }
}`), String(2*turns), ['Thread A', 'Thread B', 'Counter'], ...trace,
    ['println', 2, 'After both joins, main sees the complete count.', ['Done', 'Done', String(2*turns)]]);
};
const marks = [numberField('n', 'Mark', 115, -100, 200)];
const rounds = [numberField('n', 'Increments per worker', 2, 1, 5)];

export const concurrency: Lesson[] = [
  {
    section: '3.1', slug: 'errors', title: 'Errors and exceptions',
    theory: 'Compilation errors stop translation. Logic errors produce wrong results. At runtime Throwable includes Error for serious failures and Exception for conditions programs may handle. Checked exceptions must be caught or declared. RuntimeException subclasses are unchecked.',
    syntax: 'catch (NumberFormatException e)', mistake: 'Catch the specific exception you can handle. A broad catch can hide defects.',
    practice: 'Classify IOException and ArithmeticException as checked or unchecked.', fields: [choice('text', 'Input', 'abc', '42')],
    build: ({text}) => walk(program(`try {
    int n = Integer.parseInt("${text}");
    System.out.println(n);
} catch (NumberFormatException e) {
    System.out.println("Enter digits");
}`), text === 'abc' ? 'Enter digits' : text, ['Parse', 'Exception', 'Output'],
      ['parseInt', 0, 'Try to parse ' + text + ' as a decimal integer.'],
      [text === 'abc' ? 'catch' : 'println(n)', text === 'abc' ? 1 : 2, text === 'abc' ? 'This built-in unchecked exception matches the handler.' : 'Parsing succeeded. Print n.'],
      [text === 'abc' ? 'Enter digits' : 'println(n)', 2, 'Execution can continue after the try-catch.']),
  },
  {
    section: '3.1', slug: 'try', title: 'try, catch and finally',
    theory: 'try encloses an operation that may fail. A matching catch handles the failure. finally normally runs on both normal and exceptional exits.',
    syntax: 'try { … } catch (ArithmeticException e) { … } finally { … }', mistake: 'Integer division by zero throws. Floating-point division has different rules.',
    practice: 'Change the divisor from 0 to 3. Which line still runs?', fields: [numberField('n', 'Divisor', 0)],
    build: ({n}) => walk(program(`int divisor = ${+n};
try {
    System.out.println(12 / divisor);
} catch (ArithmeticException e) {
    System.out.println("Zero divisor");
} finally {
    System.out.println("Finished");
}`), (+n ? Math.trunc(12 / +n) : 'Zero divisor') + '\nFinished', ['try', 'catch', 'finally'],
      ['int divisor', 0, 'Read the integer divisor.', [String(+n)]], ['12 /', 0, 'Attempt integer division.'],
      [+n ? '12 /' : 'catch', +n ? 0 : 1, +n ? 'Print the integer quotient and skip the handler.' : 'Transfer ArithmeticException to the matching handler.'],
      ['Finished', 2, 'Print Finished from finally.']),
  },
  {
    section: '3.1', slug: 'throw', title: 'throw, throws and custom exceptions',
    theory: 'throw raises an exception object. throws declares possible failures to callers. Extending Exception creates a checked exception for a domain rule.',
    syntax: 'void validate(int n) throws InvalidMark', mistake: 'A throws clause declares a possibility. The throw statement actually signals it.',
    practice: 'Try both boundary values and one value outside them.', fields: marks, build: ({n}) => validation(+n),
  },
  {
    section: '3.2', slug: 'creation', title: 'Thread and Runnable', diagram: 'threads',
    theory: 'A Thread represents a path of execution. Override run in a Thread subclass or give a Runnable task to a thread. start schedules it. join waits for completion.',
    syntax: 'new Thread(task).start();', mistake: 'Calling run directly uses the current thread. ' + scheduling, practice: 'Why might a class that already extends another class prefer Runnable?',
    fields: [choice('kind', 'Creation', 'Runnable', 'Thread')],
    build: ({kind}) => walk(program(`Thread t = ${kind === 'Thread' ? 'new Worker()' : 'new Thread(new Worker())'};
t.start();
t.join();
System.out.println("Done");`, `static class Worker ${kind === 'Thread' ? 'extends Thread' : 'implements Runnable'} {
    public void run() { System.out.println("Work"); }
}`), 'Work\nDone', ['Main', 'Worker', 'Console'],
      ['Thread t', 0, 'Create a thread in state NEW.', ['Running', 'NEW']],
      ['t.start', 1, 'The worker becomes runnable.', ['Running', 'Runnable']],
      ['"Work"', 1, 'The worker runs while main can wait in join.', ['Joining', 'Running', 'Work']],
      ['"Done"', 2, 'The worker has terminated. Main prints Done.', ['Running', 'Done', 'Done']]),
  },
  {
    section: '3.2', slug: 'lifecycle', title: 'Life cycle and priorities', diagram: 'threads',
    theory: 'Java states are NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING and TERMINATED. RUNNABLE includes running. Monitor contention blocks, join can wait, and sleep creates a timed wait.',
    syntax: 't.setPriority(5); t.start(); t.join();', mistake: 'Priority is a hint. ' + scheduling, practice: 'How does joining a live thread differ from sleeping for a fixed time?',
    fields: [numberField('n', 'Priority', 5, 1, 10)],
    build: ({n}) => walk(program(`Thread t = new Thread(() -> {
    try { Thread.sleep(20); }
    catch (InterruptedException e) {
        Thread.currentThread().interrupt();
    }
});
t.setPriority(${+n});
System.out.println(t.getState());
t.start();
t.join();
System.out.println(t.getState());`), 'NEW\nTERMINATED', ['Main', 'Worker', 'Priority'],
      ['setPriority', 2, 'Set a platform thread priority before starting.', ['Running', 'NEW', String(+n)]],
      ['t.start', 1, 'Start the worker.', ['Running', 'Runnable', String(+n)]],
      ['sleep', 1, 'One possible snapshot during sleep and join.', ['Waiting', 'Timed wait', String(+n)]],
      ['t.join', 0, 'After join the worker is TERMINATED.', ['Resumed', 'Done', String(+n)]]),
  },
  {
    section: '3.2', slug: 'interrupt', title: 'Thread exceptions', diagram: 'threads',
    theory: 'Interrupting sleep can raise InterruptedException. Calling start twice on the same thread raises IllegalThreadStateException.',
    syntax: 'Thread.currentThread().interrupt();', mistake: 'When a method cannot propagate an interruption, restore the status so its caller can respond.',
    practice: 'Why does the catch block set the interrupt flag again?',
    build: () => walk(program(`Thread t = new Thread(() -> {
    Thread.currentThread().interrupt();
    try { Thread.sleep(100); }
    catch (InterruptedException e) {
        Thread.currentThread().interrupt(); // restore
        System.out.println("Interrupted");
    }
});
t.start();
t.join();`), 'Interrupted', ['Main', 'Worker', 'Handler'],
      ['t.start', 0, 'Start one worker.'], ['interrupt();', 1, 'The worker sets its own interrupt flag.'],
      ['sleep', 1, 'sleep detects the flag, clears it and throws.'], ['// restore', 2, 'Restore the flag and report the interruption.']),
  },
  {
    section: '3.2', slug: 'locks', title: 'Synchronization', diagram: 'threads',
    theory: 'A synchronized instance method locks its receiver. A shared monitor protects a read-modify-write sequence from overlapping updates.',
    syntax: 'synchronized void increment()', mistake: scheduling, practice: 'Why must both tasks use the same Counter instance?',
    fields: rounds, build: ({n}) => counter(+n),
  },
];

export const threadLabs: Lesson[] = [
  { ...concurrency[2], section: '3', slug: 'validation', title: 'Validate input with exceptions',
    requirements: 'An integer mark, a checked exception and a caller with try, catch and finally.',
    theory: 'Accept only marks between 0 and 100 and explain rejected values.', practice: 'Change the valid range to 1 through 50 and test both endpoints.' },
  { ...concurrency[6], section: '3', slug: 'counter', title: 'Synchronized shared resource',
    requirements: 'Two platform threads, one counter and a common monitor.', theory: 'Increment one shared counter safely, join both workers and verify the total.',
    practice: 'Use three workers and predict the new total before running the program.' },
];
