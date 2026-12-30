import { choice, numberField, program, walk, type Lesson } from './model';

const receiver = choice('kind', 'Receiver', 'Dog', 'Cat', 'Animal');
const pets = `static class Animal {
    String sound() { return "call"; }
}
static class Dog extends Animal {
    @Override String sound() { return "woof"; }
}
static class Cat extends Animal {
    @Override String sound() { return "meow"; }
}`;

export const objects: Lesson[] = [
  {
    section: '2.1', slug: 'inheritance', title: 'Inheritance patterns', diagram: 'tree',
    theory: 'A subclass extends one direct superclass. One parent-child pair is single inheritance. A chain is multilevel inheritance. Siblings under the same parent form a hierarchy.',
    syntax: 'class Dog extends Animal {}', mistake: 'Java permits only one direct class superclass.', practice: 'Add Cat as another child of Animal. Which methods does it inherit?',
    fields: [choice('kind', 'Pattern', 'Multilevel', 'Single', 'Hierarchical')],
    build: ({kind}) => {
      const hierarchy = kind === 'Hierarchical', single = kind === 'Single';
      const end = hierarchy ? 'Cat' : single ? 'Dog' : 'Puppy';
      return walk(program(`${end} pet = new ${end}();
System.out.println(pet.eat());`, `static class Animal {
    String eat() { return "eating"; }
}
static class Dog extends Animal {}${single ? '' : hierarchy ? '\nstatic class Cat extends Animal {}' : '\nstatic class Puppy extends Dog {}'}`),
        'eating', single ? ['Animal', 'Dog'] : ['Animal', 'Dog', end],
        ['class Animal', 0, 'Define eat once in the parent.'], ['class Dog', 1, 'Dog inherits the accessible method.'],
        [end + ' pet', single ? 1 : 2, end + ' inherits eat ' + (hierarchy || single ? 'directly from Animal.' : 'through Dog.')],
        ['return "eating"', 0, 'The implementation in Animal runs.']);
    },
  },
  {
    section: '2.1', slug: 'override', title: 'Method overriding', diagram: 'tree', fields: [receiver],
    theory: 'Overriding supplies a new implementation of an inherited instance method. Dynamic dispatch chooses the implementation using the actual object.',
    syntax: '@Override String sound() { … }', mistake: 'Changing the parameter list creates an overload.', practice: 'Use an Animal reference to a Cat. Which body executes?',
    build: ({kind}) => {
      const sound = kind === 'Dog' ? 'woof' : kind === 'Cat' ? 'meow' : 'call';
      return walk(program(`Animal pet = new ${kind}();
System.out.println(pet.sound());`, pets), sound, ['Animal', 'Dog', 'Cat'],
        ['Animal pet', 0, 'The reference type is Animal. The object is a ' + kind + '.'], ['println', 0, 'Request sound through the parent reference.'],
        ['return "' + sound, ['Animal', 'Dog', 'Cat'].indexOf(kind), 'Dispatch to ' + kind + '.sound().', ['call', 'woof', 'meow']]);
    },
  },
  {
    section: '2.1', slug: 'super', title: 'super and final', diagram: 'tree',
    theory: 'super selects the superclass constructor or implementation. A final variable can be assigned only once. A final method cannot be overridden.',
    syntax: 'super(n); super.read();', mistake: 'A final reference can still point to a mutable object.', practice: 'What happens if Child declares another read method with the same signature?',
    build: () => walk(program('System.out.println(new Child().twice());', `static class Parent {
    final int n;
    Parent(int n) { this.n = n; }
    final int read() { return n; }
}
static class Child extends Parent {
    Child() { super(6); }
    int twice() { return super.read() * 2; }
}`), '12', ['Parent', 'Child'],
      ['Child()', 1, 'Construct the child and pass 6 to its parent.'], ['this.n', 0, 'Initialize the final field once.'], ['return super', 1, 'Read the inherited value and double it.']),
  },
  {
    section: '2.1', slug: 'abstract', title: 'Abstract classes and methods', diagram: 'tree',
    theory: 'An abstract class can provide shared state and leave a method body to concrete subclasses.',
    syntax: 'abstract int area();', mistake: 'Construct a concrete subclass. An abstract class cannot be instantiated directly.',
    practice: 'Add a Rectangle subclass that supplies area().',
    build: () => walk(program('Shape s = new Square();\nSystem.out.println(s.area());', `static abstract class Shape {
    abstract int area();
}
static class Square extends Shape {
    int area() { return 4 * 4; }
}`), '16', ['Shape', 'Square'],
      ['abstract int', 0, 'Declare the required operation.'], ['Shape s', 1, 'Create a square and store it as a Shape.'], ['return 4', 1, 'The square supplies the calculation.']),
  },
  {
    section: '2.2', slug: 'interfaces', title: 'Interfaces and members', diagram: 'tree',
    theory: 'An interface specifies a contract. Another interface extends it and a class implements it. Interface fields are implicitly public static final. Default methods can supply shared behavior.',
    syntax: 'interface B extends A {} · class C implements B {}', mistake: 'Implement a public interface method with public visibility.', practice: 'Add a second implementation of Printable.',
    build: () => walk(program('Printable p = new Badge();\nSystem.out.println(p.print());', `interface Named {
    String PREFIX = "ID ";
    String name();
}
interface Printable extends Named {
    default String print() { return Named.PREFIX + name(); }
}
static class Badge implements Printable {
    public String name() { return "Ada"; }
}`), 'ID Ada', ['Named', 'Printable', 'Badge'],
      ['interface Named', 0, 'Declare a constant and an abstract method.'], ['extends Named', 1, 'Extend the contract with a default method.'],
      ['implements Printable', 2, 'Badge implements name.'], ['return Named', 1, 'The default method combines the constant with the name.']),
  },
  {
    section: '2.3', slug: 'packages', title: 'Packages and imports', diagram: 'packages',
    theory: 'A package groups related types. java.lang is available automatically. import brings a type name into scope. A static import brings a static member into scope.',
    syntax: 'import java.util.List; import static java.lang.Math.max;', mistake: 'Importing a package with a wildcard does not import its subpackages.',
    practice: 'Replace the static import with a qualified call to Math.max.',
    build: () => walk(program('List<Integer> scores = List.of(9, 12);\nSystem.out.println(max(scores.get(0), scores.get(1)));', '',
      'import java.util.List;\nimport static java.lang.Math.max;'), '12', ['java.util', 'java.lang', 'Demo'],
      ['import java', 0, 'Use the built-in List interface.'], ['import static', 1, 'Import the static max method.'], ['println', 2, 'Compare both list entries.']),
  },
  {
    section: '2.3', slug: 'custom', title: 'Creating a package', diagram: 'packages',
    theory: 'Use lowercase, often reversed-domain package names. The package declaration places classes and interfaces in that namespace.',
    syntax: 'package org.example.school;', mistake: 'Run the fully qualified class name from the class path root.',
    practice: 'Add another class in the same directory and package.',
    build: () => walk('package org.example.school;\n' + program('Named s = new Student();\nSystem.out.println(s.name());',
      'interface Named { String name(); }\nstatic class Student implements Named {\n    public String name() { return "Mira"; }\n}'), 'Mira', ['org', 'example', 'school'],
      ['package', 0, 'Save Demo.java with the package statement first.'], ['interface Named', 1, 'Compile with javac -d . Demo.java to create the directory tree.'],
      ['println', 2, 'Run java org.example.school.Demo to load the packaged class.']),
  },
];

export const objectLabs: Lesson[] = [
  {
    section: '2', slug: 'employee', title: 'Employee hierarchy', diagram: 'tree', fields: [numberField('pay', 'Base pay', 500, 0, 5000)],
    theory: 'Extend Employee and calculate pay including a fixed bonus.', requirements: 'A superclass, constructor delegation and an override.',
    syntax: 'class Manager extends Employee', mistake: 'Calling pay() inside its own override recurses. Call super.pay().', practice: 'Add an hourly employee with its own pay formula.',
    build: ({pay}) => walk(program(`Employee e = new Manager(${+pay});
System.out.println(e.pay());`, `static class Employee {
    final int base;
    Employee(int base) { this.base = base; }
    int pay() { return base; }
}
static class Manager extends Employee {
    Manager(int base) { super(base); }
    @Override int pay() { return super.pay() + 100; }
}`), String(+pay + 100), ['Employee', 'Manager'],
      ['Employee e', 1, 'Construct a manager.'], ['this.base', 0, 'Set the base pay in Employee.'], ['return super', 1, 'Add the manager bonus to the parent result.']),
  },
  {
    section: '2', slug: 'shape', title: 'Shape interface', diagram: 'tree', fields: [numberField('side', 'Side', 5, 1, 50)],
    theory: 'Compute area through an interface reference.', requirements: 'A Shape interface and a concrete Square.',
    syntax: 'class Square implements Shape', mistake: 'An implementation must match the declared return type.', practice: 'Add a Triangle implementation.',
    build: ({side}) => walk(program(`Shape shape = new Square(${+side});
System.out.println(shape.area());`, `interface Shape { int area(); }
static class Square implements Shape {
    int side;
    Square(int side) { this.side = side; }
    public int area() { return side * side; }
}`), String(+side * +side), ['Shape', 'Square'],
      ['interface Shape', 0, 'Declare the contract.'], ['Shape shape', 1, 'Supply the side length.'], ['return side', 1, 'Multiply the side by itself.']),
  },
  {
    section: '2', slug: 'package-lab', title: 'Custom Java package', diagram: 'packages',
    theory: 'Place a class and interface together in a reusable package.', requirements: 'A JDK and a working folder. Save this example as Demo.java.',
    syntax: 'javac -d . Demo.java', mistake: 'Public top-level types need matching file names.',
    practice: 'Move Greeting to its own public file and import it from another package.',
    build: () => walk(`package school.tools;
interface Greeting { String say(); }
class Welcome implements Greeting {
    public String say() { return "Welcome"; }
}
public class Demo {
    public static void main(String[] args) {
        Greeting g = new Welcome();
        System.out.println(g.say());
    }
}`, 'Welcome', ['school', 'tools', 'Demo'],
      ['package school', 0, 'Declare school.tools before the types.'], ['class Welcome', 1, 'Compile using javac -d . Demo.java. All three types land in school/tools.'],
      ['println', 2, 'Run java school.tools.Demo from the working folder.']),
  },
];
