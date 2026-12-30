export type Question = [prompt: string, options: string[], answer: number, explanation: string];
export type Exercise = [kind: string, prompt: string, response: string, snippet?: string];
type Review = { questions: Question[]; exercises: Exercise[]; test: Question[] };

export const reviews: Record<string, Review> = {
  '1': {
    questions: [
      ['Which tool turns Java source into bytecode?', ['java', 'javac', 'JVM'], 1, 'javac is the compiler supplied with the JDK. java launches the runtime.'],
      ['What is the last valid index in an array of length 5?', ['3', '4', '5'], 1, 'The first index is 0, so the valid indexes are 0 through 4.'],
    ],
    exercises: [
      ['Short answer','Explain what the JDK adds to the runtime and when javac is used.','The JDK adds development tools. javac checks Java source and produces class files. The runtime loads those files and provides libraries.'],
      ['Coding','Write a pass counter for an int array. A mark of 40 or more passes. Test with {39, 40, 90}.','Initialize count to zero. Use a for-each loop, increment when mark >= 40 and print 2.'],
      ['Predict output','Write the two values printed.','The output is 3 followed by 3.5. Integer division truncates before the first print.', 'System.out.println(7 / 2);\nSystem.out.println(7 / 2.0);'],
      ['Debugging','Correct the condition and explain the failure.','Use i < a.length. When i equals a.length, the access throws ArrayIndexOutOfBoundsException.', 'for (int i = 0; i <= a.length; i++) System.out.println(a[i]);'],
    ],
    test: [
      ['What happens after b = a, where a and b are Demo references?', ['A second Demo is constructed', 'Both references identify the same object', 'The fields are copied'], 1, 'Assignment copies a reference value. new is required for a new object.'],
      ['Which expression compares the contents of two non-null String values?', ['a == b', 'a = b', 'a.equals(b)'], 2, 'equals compares the character sequence. == compares the references.'],
      ['When does Java provide a default constructor?', ['When the class declares no constructors', 'Whenever a constructor takes an int', 'Whenever a class has private fields'], 0, 'Declaring any constructor suppresses the compiler-provided default.'],
      ['When can an object become eligible for garbage collection?', ['After each print', 'When no strong path from a root reaches it', 'Whenever one alias is set to null'], 1, 'All strong paths must be gone. Collection timing belongs to the runtime.'],
    ],
  },
  '2': {
    questions: [
      ['Dog and Cat both extend Animal. Which pattern is this?', ['Multilevel', 'Hierarchical', 'Multiple class inheritance'], 1, 'Sibling classes share a common parent.'],
      ['What does import static java.lang.Math.max permit?', ['Calling max by its simple name', 'Overriding max', 'Declaring Math as an interface'], 0, 'A static import makes the named static member available without qualifying it.'],
    ],
    exercises: [
      ['Short answer','How does an abstract class differ from an interface?','An abstract class can hold instance fields and constructors. An interface mainly describes a contract and can supply default or static behavior. A class can implement several interfaces.'],
      ['Coding','Define Shape with int area(). Implement Rectangle with width and height. Print the area for 3 × 4.','Implement public int area() { return width * height; }. Construct a Rectangle with dimensions 3 and 4 and call area through a Shape reference. It returns 12.'],
      ['Predict output','Dog overrides sound() to return "woof". Animal.sound() returns "call". Predict the result.','woof. The receiver is a Dog, so dynamic dispatch selects the Dog implementation.', 'Animal pet = new Dog();\nSystem.out.println(pet.sound());'],
      ['Debugging','Why does this implementation of a public interface method fail?','Add public to read(). The implementation cannot reduce access.', 'class Score implements ReadableScore {\n    int read() { return 9; }\n}'],
    ],
    test: [
      ['Which declaration prevents subclasses from overriding an instance method?', ['private field', 'final method', 'static import'], 1, 'final on the method disallows overriding.'],
      ['Which keyword lets one interface inherit another?', ['implements', 'super', 'extends'], 2, 'Interfaces extend interfaces. Classes implement interfaces.'],
      ['A superclass offers only Parent(int value). What can a child constructor use?', ['super(7)', 'Parent(7) as a normal call', 'an implicit super()'], 0, 'The explicit super call supplies the required argument.'],
      ['How do you launch Demo in package school.tools from the classpath root?', ['java Demo.class', 'java school.tools.Demo', 'javac school.tools'], 1, 'The java launcher expects a fully qualified class name.'],
    ],
  },
  '3': {
    questions: [
      ['Which exception must usually be caught or declared?', ['IOException', 'NullPointerException', 'ArithmeticException'], 0, 'IOException is a checked exception. The others extend RuntimeException.'],
      ['Which operation starts separate execution?', ['run()', 'start()', 'join()'], 1, 'start schedules the thread. run by itself is an ordinary method call.'],
    ],
    exercises: [
      ['Short answer','Distinguish BLOCKED and TIMED_WAITING.','BLOCKED indicates waiting for a monitor lock. TIMED_WAITING covers a wait with a specified duration, such as sleep.'],
      ['Coding','Write a validateAge method that throws a checked InvalidAge exception for negative input. Show one caller with catch.','Define InvalidAge extends Exception. Declare throws InvalidAge on validateAge and throw it when age < 0. Wrap the call in try and print its message in catch.'],
      ['Predict output','What is printed, in order?', 'catch then done. The division throws ArithmeticException and finally executes after the handler.', 'int divisor = 0;\ntry { System.out.println(12 / divisor); }\ncatch (ArithmeticException e) { System.out.println("catch"); }\nfinally { System.out.println("done"); }'],
      ['Debugging','Two threads share a Counter. Why can its result be too low and how can you fix it?', 'The read, add and write operations can interleave. Make increment synchronized on the one shared counter and join both workers before reading value.', 'void increment() { value++; }'],
    ],
    test: [
      ['Which keyword signals an exception at a particular statement?', ['throws', 'throw', 'catch'], 1, 'throw raises an exception object. throws declares a possible outcome.'],
      ['Which block normally runs after the matching catch?', ['try', 'finally', 'a second catch'], 1, 'finally normally runs after either outcome.'],
      ['Where does a synchronized instance method acquire its monitor?', ['The receiver object', 'The calling thread name', 'The method argument'], 0, 'The object that receives the call supplies the monitor.'],
      ['What can happen when sleep encounters a thread interruption?', ['The priority increases', 'The thread restarts', 'InterruptedException is thrown'], 2, 'sleep can clear the status and throw InterruptedException.'],
    ],
  },
  '4': {
    questions: [
      ['Which manager gives every cell the same size?', ['GridLayout', 'BorderLayout', 'FlowLayout'], 0, 'GridLayout divides its available area into equal cells.'],
      ['Which listener is used for an AWT checkbox selection change?', ['ActionListener', 'ItemListener', 'TextListener'], 1, 'An ItemListener handles changes to selected items.'],
    ],
    exercises: [
      ['Short answer','Explain source → event → listener for a Send button.','The button is the source. It emits an ActionEvent, and the registered ActionListener handles it in actionPerformed.'],
      ['Coding','Build a Swing form with a name field and a Greeting button. Show the name in a label after clicking.','Create the form on the event dispatch thread. Register addActionListener(e -> label.setText("Hi " + field.getText().trim())).'],
      ['Predict output','Predict output after two activations of the Send button.', 'sent is printed twice. The same registered listener runs for each action.', 'send.addActionListener(e -> System.out.println("sent"));'],
      ['Debugging','The first component disappears. Explain and fix.', 'Both additions target CENTER by default. Put the menu in NORTH and the editor in CENTER.', 'frame.add(menu);\nframe.add(editor);'],
    ],
    test: [
      ['Which Swing component shows a hierarchy?', ['JTree', 'JTable', 'JTextField'], 0, 'JTree displays parent and child nodes.'],
      ['Which listener handles mouse movements and drags?', ['MouseListener', 'MouseMotionListener', 'KeyListener'], 1, 'MouseMotionListener supplies mouseMoved and mouseDragged.'],
      ['What should you check after a native FileDialog is cancelled?', ['Whether the selected filename is null', 'Whether the layout is GridLayout', 'Whether the button is disabled'], 0, 'getFile can return null when no file was chosen.'],
      ['Where should a long database task run in a Swing app?', ['In the paint callback', 'In a worker thread', 'In an ActionListener on the event thread'], 1, 'Moving blocking work off the event thread keeps the UI responsive.'],
    ],
  },
  '5': {
    questions: [
      ['Which class listens for TCP clients?', ['DatagramPacket', 'ServerSocket', 'URLConnection'], 1, 'ServerSocket listens. accept returns a connected Socket.'],
      ['Which operation describes a datagram guarantee?', ['Delivery in order', 'Automatic retry', 'A message boundary'], 2, 'UDP preserves a datagram’s boundary while delivery and order are not guaranteed.'],
    ],
    exercises: [
      ['Short answer','Describe how a proxy differs from the final server.','The proxy receives and relays the request. The final server provides the requested service. A proxy can route the request to another host.'],
      ['Coding','Add a reply to the local TCP example. Explain how the client knows when to stop reading.','Write the reply on the accepted peer’s output stream and shut down peer output. The client can then use readAllBytes() and decode the UTF-8 result.'],
      ['Predict output','Predict the result using a numeric loopback address.', 'true. 127.0.0.1 is an IPv4 loopback address.', 'InetAddress local = InetAddress.getByName("127.0.0.1");\nSystem.out.println(local.isLoopbackAddress());'],
      ['Debugging','Why might this print extra characters?', 'The buffer can hold more bytes than arrived. Decode from getOffset for getLength bytes using the agreed charset.', 'String message = new String(packet.getData(), UTF_8);'],
    ],
    test: [
      ['Which pair helps identify a service on a chosen transport?', ['Filename and extension', 'IP address and port', 'Packet size and charset'], 1, 'A transport endpoint includes the address and port.'],
      ['How does a program preserve separate messages over TCP?', ['Use explicit framing', 'Assume each read matches one write', 'Switch URL protocol names'], 0, 'TCP is an ordered byte stream. Applications define message boundaries.'],
      ['Which object carries a UDP payload and its length?', ['SocketOption', 'InetAddress', 'DatagramPacket'], 2, 'DatagramPacket describes the message and its addressing metadata.'],
      ['What does URL.openConnection() return?', ['A downloaded page', 'A configurable connection object', 'A completed UDP exchange'], 1, 'The returned URLConnection allows configuration before the request actually connects.'],
    ],
  },
  '6': {
    questions: [
      ['Which JDBC type uses middleware?', ['Type 1', 'Type 3', 'Type 4'], 1, 'Type 3 forwards JDBC requests through a middleware server.'],
      ['Where does a new ResultSet start?', ['Before the first row', 'On the first row', 'On the last row'], 0, 'Call next before attempting to read a row.'],
    ],
    exercises: [
      ['Short answer','Describe which layer owns JDBC in a three-tier application.','The application service owns the database connection, validation and SQL. The client calls the service and the database stores and queries rows.'],
      ['Coding','Write a prepared statement to change a name by student ID. Provide parameter types and order.','Prepare UPDATE students SET name = ? WHERE id = ?. Call setString(1, name), setInt(2, id), and use executeUpdate to check the count.'],
      ['Predict output','The table has only ID 1. Predict the output of the lab’s prepared DELETE WHERE id = ? for ID 7.','0 rows changed. No row satisfies the WHERE clause.'],
      ['Debugging','Fix this query so a name with an apostrophe is handled as data.','Use SELECT id FROM students WHERE name = ? and bind the name with setString(1, input).', 'String sql = "SELECT id FROM students WHERE name = \'" + input + "\'";'],
    ],
    test: [
      ['Which method binds an integer to a SQL placeholder?', ['ps.getInt(1)', 'ps.setInt(1, id)', 'rs.next(id)'], 1, 'Parameter positions start at 1. setInt binds a numeric value.'],
      ['Which command normally returns an affected-row count?', ['executeUpdate for DELETE', 'executeQuery for SELECT', 'ResultSet.next'], 0, 'executeUpdate reports the number of affected rows for the delete.'],
      ['What identifies the database family to DriverManager?', ['The Java package', 'The SQL column name', 'The JDBC URL'], 2, 'DriverManager looks for a registered driver that accepts the URL.'],
      ['What is the purpose of a WHERE clause when updating one student?', ['Specify the column type', 'Limit the operation to matching rows', 'Close the connection'], 1, 'Without a filtering clause the command can update every row.'],
    ],
  },
};
