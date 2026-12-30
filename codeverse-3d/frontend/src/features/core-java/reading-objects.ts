import { readings } from './reading';

export const objectReading = readings([
 ['inheritance','A common parent lets several related types reuse behavior and be passed to the same method.',[
  ['Single inheritance','A class has one direct superclass. An Animal parent can provide eat() once for Dog to inherit. Constructors and private members are not inherited as accessible subclass members.'],
  ['Multilevel inheritance','Puppy extends Dog and Dog extends Animal. A Puppy can use accessible methods from both ancestors. Changing the shared Animal implementation affects descendants that inherit it.'],
  ['Hierarchical inheritance','Dog and Cat can independently extend Animal. They share the parent contract and can implement different behaviors. Use inheritance where each child can sensibly stand in for the parent.']],
  'Draw a three-level chain and a separate hierarchy with two siblings. Identify the direct superclass of each class.',
  'One direct parent per class. A chain is multilevel and siblings form a hierarchy.'],
 ['override','Overriding lets a caller use one API while each object responds in its own way.',[
  ['Signature and visibility','The child supplies a compatible instance method with the same name and parameter types. A reference return type may be more specific. The override cannot reduce access or introduce broader checked exceptions.'],
  ['Dynamic dispatch','The declared reference type determines which calls are legal. At runtime the object determines the override. If Animal pet holds a Dog, pet.sound() invokes Dog.sound().'],
  ['Static and overloaded methods','Static methods can be hidden. Overloads are chosen at compile time using argument types. The @Override annotation asks the compiler to verify the intended override.']],
  'Given Animal pet = new Cat(), predict the result of pet.sound() and explain how the compiler and JVM each participate.',
  'Same signature, compatible override, implementation selected using the receiver at runtime.'],
 ['super','Delegation to a superclass avoids duplicating setup and preserves behavior that a child wants to extend.',[
  ['super in constructors','Use super(arguments) to select a superclass constructor. With no explicit delegation, Java normally inserts super(). If that constructor is unavailable, supply the required arguments.'],
  ['super for members','super.read() calls the accessible parent implementation. It is useful when an override adds behavior around that implementation.'],
  ['final rules','A final variable can be assigned once. A final method cannot be overridden. A final class cannot be extended. The contents of an object referred to by a final field can still be mutable.']],
  'Distinguish final on a variable, a method and a class. Explain why explicit constructor delegation may be required.',
  'Use super for parent behavior and final to express a specific restriction.'],
 ['abstract','An abstract type can share fields and behavior while requiring each concrete subtype to fill in an operation.',[
  ['Abstract class','Declare the class abstract. It can contain fields, constructors, concrete methods and abstract methods. A constructor still initializes the parent part when a concrete child is created.'],
  ['Abstract method','Declare the signature without a body. A concrete child must implement all remaining abstract methods. An abstract subclass may defer those implementations further.'],
  ['Working through the parent','A Shape variable can hold a Square or Rectangle. A call to area uses the receiver’s implementation, so client code can operate on all shapes uniformly.']],
  'Can an abstract class have a constructor or contain only concrete methods? Explain both.',
  'Declare a shared base, fulfill abstract methods in concrete subclasses, and call through the common type.'],
 ['interfaces','Interfaces define what a type can do and let unrelated classes share an API.',[
  ['Declare and implement','Declare a contract with interface. A class uses implements and supplies public bodies for required methods. A class can implement more than one interface.'],
  ['Extend and compose','An interface extends one or more interfaces. Implementers inherit the obligations of each parent contract. A default method can supply code, and competing defaults may require an explicit override.'],
  ['Members','Fields are public static final. Instance methods are normally public abstract unless they supply default behavior or use another permitted form. Interfaces can have static methods called on the interface name and private helpers for shared implementation.']],
  'Compare extends between interfaces with implements on a class, and state the implicit modifiers on an interface field.',
  'Interfaces describe capabilities. Implement the required methods and access constants by interface name.'],
 ['packages','Packages avoid name collisions and group types by responsibility.',[
  ['Built-in packages','java.lang holds core types and is imported implicitly. java.util provides collections and utilities. java.io and java.net address streams and networking respectively.'],
  ['Type imports','Import a type such as java.util.List to use List without its full name. A wildcard imports accessible types in one package. If two types share a simple name, qualify one of them explicitly.'],
  ['Static imports','import static java.lang.Math.max makes max available as a simple name. Use it for a small number of recognizable members, especially when the declaring type is clear from context.']],
  'Explain the difference between both imports in the example and rewrite the call without a static import.',
  'Packages organize types. Normal imports shorten type names and static imports shorten member names.'],
 ['custom','A package gives your own classes and interfaces stable names that other programs can import.',[
  ['Declaration and naming','Put the package declaration before imports and type declarations. Lowercase reversed-domain names help avoid collisions. Match the directory structure to the package when organizing sources.'],
  ['Classpath and compilation','javac -d . places generated class files under the matching package directory. Run the fully qualified class name from the classpath root, which is the directory above the first segment.'],
  ['Sharing types','A package can hold classes and interfaces. For cross-package use, declare the type public, give each public top-level type its own correctly named file and import it by its fully qualified name.']],
  'For school.tools.Welcome, identify the package, simple class name and location of the compiled file.',
  'Declare the package, compile from a known root, and launch or import the qualified name.'],
]);
