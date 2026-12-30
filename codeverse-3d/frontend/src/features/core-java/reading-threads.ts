import { readings } from './reading';

export const threadReading = readings([
 ['errors','Classifying a failure tells you whether to fix source, handle input, or let a serious failure propagate.',[
  ['Compile-time, logic and runtime','A syntax or type violation stops compilation. A logic error can run normally while producing the wrong answer. A runtime exception interrupts execution at a particular statement.'],
  ['Throwable hierarchy','Error covers serious problems such as OutOfMemoryError. Exception includes conditions applications can handle. Catch only failures for which you can supply a meaningful response.'],
  ['Checked and unchecked','IOException is checked, so a caller must catch or declare it. ArithmeticException and NumberFormatException extend RuntimeException and are unchecked. Their causes can often be prevented with validation.']],
  'Classify IOException, NumberFormatException, a wrong formula and a missing semicolon.',
  'Identify when the failure occurs, then choose the appropriate repair or handler.'],
 ['try','Structured exception handling keeps recovery near the operation that can fail.',[
  ['Normal path','Execution enters try. When statements complete normally Java skips the catch clauses. finally normally runs before continuing after the construct.'],
  ['Exceptional path','A thrown object skips the rest of try. Java tests handlers top to bottom and selects the first compatible type. If no handler matches, the exception propagates to the caller after finally.'],
  ['Cleanup','finally normally executes even when try or catch returns. Avoid returning from finally because it can mask an exception or a result. For AutoCloseable resources, prefer try-with-resources.']],
  'Predict both output lines for divisor 0 and divisor 3. Explain which statements are skipped.',
  'Put risky work in try, recovery in matching catch blocks, and cleanup in finally or try-with-resources.'],
 ['throw','A custom exception gives a domain failure a meaningful type and message.',[
  ['throw','throw sends an exception object to the caller’s handling path and ends the normal flow at that line. Construct the exception with a message explaining the violated rule.'],
  ['throws','A throws clause declares possible exceptional outcomes of a method. Checked exceptions must be caught or declared by the next caller. An unchecked exception can still propagate even without a declaration.'],
  ['Built-in and custom types','Use a standard type such as IllegalArgumentException for an invalid argument when it fits. Extend Exception for a checked condition callers should handle explicitly.']],
  'Explain the difference between throwing InvalidMark and declaring throws InvalidMark.',
  'Declare a possible failure with throws and signal an actual failure with throw.'],
 ['creation','Concurrency lets independent tasks make progress while another task waits or computes.',[
  ['Thread and task','A Thread represents a path of execution. A Runnable represents work and has a void run() method. Implement Runnable when you want to separate the task from the thread or already extend another class.'],
  ['Starting execution','Use start once to make a thread eligible to run. Calling run directly just executes a normal method on the caller thread. More than one platform thread may run at once depending on resources.'],
  ['Joining','join waits until a worker terminates and establishes visibility of its completed work to the joining thread. With two workers the order of their prints can vary unless you explicitly coordinate them.']],
  'Explain the difference between start(), run() and join().',
  'Define the work, start the worker, and join when you need its result.'],
 ['lifecycle','States help you tell whether a thread is ready to run, waiting on a lock or already finished.',[
  ['States','NEW precedes start. RUNNABLE includes execution and eligibility to run. BLOCKED means waiting for a monitor. WAITING or TIMED_WAITING describes waiting indefinitely or with a limit. TERMINATED follows completion.'],
  ['Thread methods','sleep pauses the current thread for a duration and keeps any monitors it owns. join waits for another thread. getState returns a snapshot that can change immediately. interrupt requests cooperative interruption.'],
  ['Priorities','Platform thread priorities range from 1 to 10. The OS and JVM influence how they are used. Rely on a lock or ordering primitive for correctness rather than a priority hint.']],
  'Differentiate BLOCKED from TIMED_WAITING and explain why a higher priority is insufficient for ordering.',
  'States describe current execution. Use synchronization and join to guarantee behavior.'],
 ['interrupt','Interruption gives a worker a cooperative way to stop waiting or cancel work.',[
  ['InterruptedException','Blocking methods such as sleep and join can throw InterruptedException and clear the interrupted status. A caller may propagate the exception or restore the status and stop the affected operation.'],
  ['IllegalThreadStateException','A Thread object can be started only once. To rerun work, create a new Thread with an appropriate task.'],
  ['Safe response','Check Thread.currentThread().isInterrupted() in a long-running loop if cancellation is supported. Avoid continuing silently after a requested cancellation.']],
  'Compare a cooperative interruption with calling start a second time on a terminated thread.',
  'Treat interruption as a signal and restart work with a new thread object.'],
 ['locks','Shared updates can lose changes when multiple threads read and write the same value concurrently.',[
  ['Race condition','value++ reads, adds one and writes. Two workers can read the same old value and store the same new value, losing an increment.'],
  ['Monitor','A synchronized instance method locks its receiver. Only one thread at a time can hold the monitor. The lock is released when the method exits, including exceptional exits. Synchronization also makes prior writes visible to the next lock holder.'],
  ['Scope and ordering','All workers must use the same lock to protect the same data. Use join before printing the final count. Avoid holding locks longer than needed, and use a consistent order if you must acquire several locks.']],
  'Describe a lost update with two workers and explain why synchronizing on two separate objects cannot fix it.',
  'Share a lock, protect the complete operation, and wait for both workers before reading the result.'],
]);
