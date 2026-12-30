import { readings } from './reading';

export const basicReading = readings([
  ['runtime', 'Understanding the three roles helps you diagnose whether you are missing a compiler, a library, or a compatible runtime.', [
    ['Java features', 'Static typing allows the compiler to check operations before execution. Classes group state and behavior, the JVM verifies bytecode, and automatic garbage collection manages memory for unreachable objects. The same bytecode can run on compatible JVMs for different operating systems.'],
    ['JDK, JRE and JVM', 'The JDK contains developer tools such as javac and a runtime. JRE describes the runtime environment, including standard libraries. The JVM loads classes, manages memory and executes bytecode. Frequently executed code may be compiled to native instructions at runtime.'],
    ['Version compatibility', 'A newer compiler may emit bytecode that an older JVM cannot load. Select the appropriate target with javac --release when you need to support an older Java release.'],
  ], 'Explain why bytecode can travel between platforms even though the JVM itself is built for a particular platform.', 'Develop with the JDK, load libraries in the runtime, execute bytecode on the JVM.'],
  ['compile', 'Separating compilation from execution makes diagnostics easier to interpret.', [
    ['Programming environment', 'Write a plain-text .java file and use a terminal or IDE with a configured JDK. If a class is public, its filename must match the class name, including capitalization. Confirm your tools with javac -version and java -version.'],
    ['Compilation', 'Run javac Demo.java from the source folder. The compiler checks syntax and types and writes .class files. Read the first error and its line number before fixing later messages, which can be consequences of the first.'],
    ['Execution', 'Run java Demo from the classpath root. The launcher looks for the class by name and invokes public static void main(String[] args). For a packaged class, use the fully qualified name.'],
  ], 'A missing semicolon is a compile-time error. Dividing an int by zero using a variable can fail at runtime.', 'Edit source, compile with javac, then launch the class with java.'],
  ['objects', 'Objects let several records share one design while keeping separate values.', [
    ['Class and instance', 'The class defines fields and methods. new creates an instance. Instance fields belong to individual objects. A static field belongs to the class and can be shared across instances.'],
    ['References and members', 'A variable of a class type stores a reference. Dot notation uses that reference to select members. Assigning b = a copies the reference, so edits through either name affect the same object.'],
    ['Stack and heap', 'A method call has a stack frame for its execution state and locals, including local references. Objects and their fields live on the heap in the JVM model. The references can disappear when the method returns while an object can stay reachable through another reference.'],
  ], 'Draw two stack references pointing to one heap object and predict what happens after editing an instance field through either one.', 'A class defines a design. Each new expression creates an instance and returns a reference.'],
  ['types', 'Choosing a suitable type keeps values meaningful and exposes invalid operations early.', [
    ['Tokens', 'Keywords such as int are reserved. Identifiers name things such as count. Literals express values such as 10 or true. Operators perform work, and separators such as semicolons and braces structure statements and blocks.'],
    ['Primitives', 'byte, short, int and long store signed integers of 8, 16, 32 and 64 bits. float and double store approximate floating-point values. char holds a UTF-16 code unit, and boolean holds true or false. Use L for a long literal and F for a float literal when needed.'],
    ['Reference types', 'Classes, arrays and interfaces are reference types. A reference may be null. A String can contain many code units, and comparing its content typically requires equals.'],
  ], 'Identify tokens in int count = 3;. Explain why "A" and \'A\' have different types.', 'A token is a lexical unit. Primitive values and object references follow different rules.'],
  ['scope', 'Scope controls where a name can be used, while a named constant makes rules easier to find and change.', [
    ['Local variables and fields', 'A local variable belongs to a method or block and must be assigned before it is read. Instance fields have default values and belong to each object. A static field belongs to the class.'],
    ['Constants', 'Use final to prevent reassignment and static final for a constant shared by the class. Java convention uses uppercase names for constants, such as PASS_MARK. A final reference can still refer to a mutable object.'],
    ['Block scope', 'A declaration is visible in its enclosing block from the declaration onward. Inner blocks can read visible outer names. this.field distinguishes an instance field from a parameter of the same name.'],
  ], 'Explain why a local variable can fail to compile when uninitialized while an int field starts at zero.', 'Initialize locals, keep scope narrow, and give fixed rules descriptive names.'],
  ['cast', 'Conversion rules affect money calculations, averages and any expression that mixes numeric types.', [
    ['Widening and narrowing', 'Java can widen an int to a long automatically. A narrowing cast is explicit and may lose range or precision. Casting a finite in-range double to int truncates toward zero. Some widening conversions, such as int to float, can also lose precision.'],
    ['Operators', '+, -, *, / and % are arithmetic. < and >= compare magnitudes. == and != test equality. ! negates a boolean. && and || short-circuit, so the second operand may be skipped. = assigns a value.'],
    ['Expressions', 'An expression evaluates to a value, such as n / 2.0. Operand types control numeric promotion before assignment. Multiplication and division bind before addition. Parentheses make grouping explicit.'],
  ], 'Predict (double)(7 / 2), 7 / 2.0 and (int)(-7 / 2.0).', 'Choose operand types before calculating and use explicit casts only when the information loss is suitable.'],
  ['conditions', 'Branches let programs apply rules such as validating a mark or selecting a menu command.', [
    ['if and else', 'Java requires a boolean condition. In an if / else if / else chain, the first true condition wins. Order thresholds from most specific to broadest. A final else covers the remaining cases.'],
    ['switch', 'A switch selects among discrete values, such as an int, enum or String. Classic cases can fall through without break. Arrow cases avoid fall-through. default handles values with no matching case.'],
    ['Boundary checks', 'Test below, at and above a threshold. Use && to require two conditions and || when either is sufficient. With references, check for null before accessing a member.'],
  ], 'Explain why a mark of 80 is misclassified when the >= 40 branch comes first.', 'Check conditions in order and test the exact boundaries.'],
  ['loops', 'A loop repeats work without duplicating code and makes it possible to process collections of any size.', [
    ['for', 'Initialization runs once. Before every iteration, Java tests the condition. It then runs the body and update. Use an enhanced for when you only need elements and do not need their indexes.'],
    ['while and do-while', 'while checks its condition before entering. do-while checks after the first body execution. break exits the loop, and continue skips the rest of the current iteration.'],
    ['Tracing', 'Track the counter, test and accumulator on paper. An off-by-one changes how many iterations run. A counter that never reaches the stopping condition can create an infinite loop.'],
  ], 'Write a trace table for i = 0 through i < 3. Include the failed test after the final update.', 'Initialize, test, run the body, and move toward termination.'],
  ['arrays', 'Arrays make it easy to store and process related values through a single reference.', [
    ['Allocation and indexing', 'Use new int[3] or an initializer such as {4, 8, 12}. The length is fixed, slots start at index 0, and numeric elements default to zero. Access outside the valid range throws ArrayIndexOutOfBoundsException.'],
    ['Traversal and mutation', 'Use i < a.length to visit every position. Assignment changes one slot. An enhanced for copies primitive elements into a local variable, so assigning to that loop variable leaves the array intact.'],
    ['Multidimensional arrays', 'An int[][] is an array of int[] references. Rows may have different lengths. Use a[row].length as the inner bound.'],
  ], 'Predict a.length after assigning a[1]. Explain how aliasing affects two variables that reference the same array.', 'Use zero-based indexes below length. Allocate a different array when the size must change.'],
  ['strings', 'Text handling is easier when you know which operations produce new strings and which edit a buffer.', [
    ['String', 'A String is immutable. Methods such as concat and substring produce a resulting String without changing the receiver. Use equals for content rather than reference identity. length counts UTF-16 code units.'],
    ['StringBuffer', 'A StringBuffer can grow and change. append adds at the end, insert adds at an index and delete removes a range. Its methods synchronize individual calls. Use toString when you want a String snapshot.'],
    ['Choosing a representation', 'Use String for fixed text or short expressions. Use a mutable buffer for repeated editing. StringBuilder is a common alternative for single-threaded construction.'],
  ], 'Explain why word.concat("!") without assignment leaves word intact while buffer.append("!") changes the buffer.', 'String values stay fixed. StringBuffer operations edit the sequence in place.'],
  ['vector', 'Growable collections support unknown item counts, and wrappers allow primitive-like values in generics.', [
    ['Vector', 'Vector is an indexed collection that grows as you add items. add grows the logical size, get reads an item, set replaces it and remove deletes it. size counts elements, while capacity counts available storage.'],
    ['Wrapper classes', 'Integer, Double, Character and Boolean are common wrappers. Boxing converts a primitive to a wrapper, unboxing reads the primitive. Integer.parseInt returns an int, while Integer.valueOf returns an Integer.'],
    ['Thread and value behavior', 'Vector synchronizes individual operations, so a multi-operation check followed by an edit may still need coordination. Compare wrapper values with equals. Unboxing null throws NullPointerException.'],
  ], 'Why does Vector<int> fail to compile? What is the difference between size and capacity?', 'Use reference types as type arguments and distinguish collection size from storage capacity.'],
  ['constructors', 'Constructors establish valid initial state for each new object.', [
    ['Initialization', 'A constructor has the class name and no return type. Java initializes fields before constructor logic uses them. Use this.field = field to distinguish the receiver field from a parameter.'],
    ['Constructor types', 'A no-argument constructor takes no arguments. Java supplies a default constructor when the class declares none. A parameterized constructor accepts initial values. A copy constructor is an ordinary constructor that accepts an existing instance and copies selected fields.'],
    ['Overloading and delegation', 'Constructors can take different parameter lists. this(...) delegates to another constructor in the same class so validation can be shared. super(...) initializes the parent part. Constructor delegation must not form a cycle.'],
  ], 'Distinguish a compiler-provided default constructor from a no-argument constructor you write.', 'Constructors initialize new objects. Overload by parameter list and share initialization through delegation.'],
  ['methods', 'Methods separate reusable behavior into small units with explicit inputs and outputs.', [
    ['Declaration and call', 'A method declaration supplies a return type, name, parameters and body. void indicates no returned value. Instance calls have a receiver. static methods are associated with the class. Java passes argument values, including reference values, by value.'],
    ['Overloading', 'Java chooses among applicable overloads at compile time using argument types and arity. Two declarations cannot differ only by return type. Overriding instead changes an inherited instance implementation.'],
    ['Nested calls', 'Arguments are evaluated before invoking the surrounding method. In add(add(x), 2), the first add returns a value that becomes an argument of the second. Each active call has its own execution frame.'],
  ], 'Walk through overload selection for one int versus two ints, and trace the inner return before the outer invocation.', 'Define a clear contract, overload with different parameters, and evaluate inner arguments first.'],
  ['arguments', 'Arguments configure a program from the terminal without editing its source.', [
    ['Entry point', 'The launcher provides String[] args to main. args[0] is the first argument after the class name, and args.length tells you how many were supplied.'],
    ['Quoting and parsing', 'Shell quoting groups values containing spaces. Numeric input still arrives as text. Use Integer.parseInt and handle invalid input if your program expects a number.'],
    ['Absent input', 'Check the argument count before reading a slot. Choose a default or print brief usage instructions when required values are missing.'],
  ], 'For java Demo "Ada Lovelace" 7, identify args.length and both element values.', 'Check the count, read each string, then validate and convert it.'],
  ['gc', 'Reachability explains why unused objects eventually release memory and why retained references can keep memory in use.', [
    ['Roots and aliases', 'The garbage collector traces objects from roots such as active references and static fields. Any strong path is enough to keep an object reachable, even if a different reference is set to null.'],
    ['Eligibility', 'Two objects can point to each other and still be eligible for collection when no root can reach either. Eligibility does not imply immediate reclamation.'],
    ['Resources', 'Use try-with-resources for files, sockets and database connections. Releasing those resources predictably is a separate responsibility from automatic heap reclamation.'],
  ], 'Explain why a cycle can be collected and why System.gc() cannot promise a collection at a chosen moment.', 'Follow root references to decide reachability. Close external resources explicitly.'],
  ['access', 'Access control lets a class protect its state and expose a stable public API.', [
    ['public and private', 'A public member can be used where the declaring type is accessible. Private members are kept inside the class and its enclosing nest. A private field with a validated method can prevent invalid state.'],
    ['Package-private and protected', 'Omitting the modifier gives same-package access. protected also permits certain access in subclasses outside the package, through the subclass context and a compatible receiver.'],
    ['Choosing visibility', 'Expose the smallest interface callers need. Top-level classes can be public or package-private. Member declarations have the wider set of access choices.'],
  ], 'Compare package-private and protected for a subclass in a different package.', 'Choose visibility deliberately and keep implementation details private when possible.'],
]);
