import { program } from './model';

export const codingSolutions: Record<string, string> = {
  '1': program(`int[] marks = {39, 40, 90};
int passes = 0;
for (int mark : marks) {
    if (mark >= 40) passes++;
}
System.out.println(passes);`),
  '2': program(`Shape shape = new Rectangle(3, 4);
System.out.println(shape.area());`, `interface Shape {
    int area();
}
static class Rectangle implements Shape {
    private final int width, height;
    Rectangle(int width, int height) {
        this.width = width;
        this.height = height;
    }
    public int area() {
        return width * height;
    }
}`),
  '3': program(`try {
    validateAge(-1);
} catch (InvalidAge e) {
    System.out.println(e.getMessage());
}`, `static class InvalidAge extends Exception {
    InvalidAge() {
        super("Age must be zero or greater");
    }
}
static void validateAge(int age) throws InvalidAge {
    if (age < 0) throw new InvalidAge();
}`),
  '4': program(`SwingUtilities.invokeLater(() -> {
    JFrame frame = new JFrame("Greeting");
    frame.setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE);
    JPanel form = new JPanel();
    JTextField name = new JTextField(12);
    JButton greet = new JButton("Greeting");
    JLabel result = new JLabel("Ready");
    greet.addActionListener(e -> {
        result.setText("Hi " + name.getText().trim());
        frame.pack();
    });
    form.add(name);
    form.add(greet);
    form.add(result);
    frame.add(form);
    frame.pack();
    frame.setVisible(true);
});`, '', 'import javax.swing.*;'),
  '5': program(`InetAddress host = InetAddress.getLoopbackAddress();
try (ServerSocket server = new ServerSocket(0, 1, host);
     Socket client = new Socket(host, server.getLocalPort());
     Socket peer = server.accept()) {
    client.getOutputStream().write("Hello".getBytes(UTF_8));
    client.shutdownOutput();
    String request = new String(peer.getInputStream().readAllBytes(), UTF_8);
    peer.getOutputStream().write(("Reply: " + request).getBytes(UTF_8));
    peer.shutdownOutput();
    System.out.println(new String(client.getInputStream().readAllBytes(), UTF_8));
}`, '', 'import java.net.*;\nimport static java.nio.charset.StandardCharsets.UTF_8;'),
  '6': program(`try (Connection db = DriverManager.getConnection("jdbc:sqlite::memory:")) {
    try (Statement setup = db.createStatement()) {
        setup.executeUpdate("CREATE TABLE students(id INTEGER PRIMARY KEY, name TEXT)");
        setup.executeUpdate("INSERT INTO students VALUES (1, 'Asha')");
    }
    String sql = "UPDATE students SET name = ? WHERE id = ?";
    try (PreparedStatement update = db.prepareStatement(sql)) {
        update.setString(1, "Mira");
        update.setInt(2, 1);
        System.out.println(update.executeUpdate());
    }
}`, '', 'import java.sql.*;'),
};
