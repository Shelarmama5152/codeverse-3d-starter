import { choice, jstr, numberField, program, textField, walk, type Lesson, type Student, type Trace } from './model';

export const initialRows: Student[] = [{id: 1, name: 'Asha'}, {id: 2, name: 'Jay'}];
const schema = 'CREATE TABLE IF NOT EXISTS students (id INTEGER PRIMARY KEY, name TEXT NOT NULL)';
const queries: Record<string,string> = {
  INSERT: 'INSERT INTO students(name,id) VALUES (?,?) ON CONFLICT(id) DO NOTHING',
  SELECT: 'SELECT id,name FROM students ORDER BY id',
  Search: 'SELECT id,name FROM students WHERE id = ?',
  UPDATE: 'UPDATE students SET name = ? WHERE id = ?',
  DELETE: 'DELETE FROM students WHERE id = ?',
};
const requirements = 'For standalone Java, put an SQLite JDBC driver and its runtime dependencies on the classpath. The web preview uses local sample rows.';
const databaseFields = [choice('action','Operation','INSERT','SELECT','Search','UPDATE','DELETE'), numberField('id','Student ID',3,1,9999), textField('name','Student name','Mira',24)];

function databaseWalk(action: string, id: number, name: string, rows: Student[], project = false) {
  const reading = action === 'SELECT' || action === 'Search';
  const usesName = action === 'INSERT' || action === 'UPDATE';
  const exists = rows.some(row => row.id === id);
  const changed = action === 'INSERT' ? !exists : exists;
  const updated = rows.map(row => row.id === id && action === 'UPDATE' ? {id,name} : row)
    .filter(row => action !== 'DELETE' || row.id !== id);
  if (action === 'INSERT' && !exists) updated.push({id,name});
  updated.sort((a,b) => a.id - b.id);
  const found = action === 'Search' ? rows.filter(row => row.id === id) : rows;
  const output = reading ? found.map(row => row.id + ' ' + row.name).join('\n') || 'No rows' : (changed ? '1 row changed' : '0 rows changed');
  const query = queries[action];
  const seed = rows.map(row => `    seed.setInt(1, ${row.id});
    seed.setString(2, ${jstr(row.name)});
    seed.executeUpdate();`).join('\n');
  const sql = `try (PreparedStatement ps = db.prepareStatement("${query}")) {
${usesName ? `    ps.setString(1, ${project ? 'name' : jstr(name)});\n` : ''}${action !== 'SELECT' ? `    ps.setInt(${usesName ? 2 : 1}, ${project ? 'id' : id});\n` : ''}${reading ? `    try (ResultSet rs = ps.executeQuery()) {
        StringBuilder out = new StringBuilder();
        while (rs.next()) {
            out.append(rs.getInt("id")).append(" ")
               .append(rs.getString("name")).append("\\n");
        }
        return out.length() == 0 ? "No rows" : out.toString().trim();
    }` : `    int count = ps.executeUpdate();
    return count == 1 ? "1 row changed" : "0 rows changed";`}
}`;
  const sample = project ? managementProgram(id, name, action) : program(`try (Connection db = DriverManager.getConnection("jdbc:sqlite::memory:")) {
    try (Statement setup = db.createStatement()) {
        setup.executeUpdate("${schema}");
    }
    try (PreparedStatement seed = db.prepareStatement(
            "INSERT INTO students(id,name) VALUES (?,?)")) {
${seed.replace(/\n/g,'\n    ')}
    }
    System.out.println(run(db));
}`, `static String run(Connection db) throws SQLException {
    ${sql.replace(/\n/g,'\n    ')}
}`, 'import java.sql.*;');
  const trace: Trace[] = [];
  if (project) trace.push(['new JFrame', 0, 'Open the registration form and select ' + action + '.'],
    ['id < 1', 0, 'Validate the ID and any required name before touching the database.']);
  trace.push(['DriverManager.getConnection', 1, 'Obtain a JDBC connection. The browser uses a local simulation.', ['Java', 'Connect', 'Ready']],
    [project ? 'case "' + action + '"' : 'PreparedStatement ps', 1, query, ['Java','Prepare',action]]);
  if (usesName) trace.push(['ps.setString', 1, 'Bind the name to placeholder 1 as data. Quotes remain part of the value.', ['Name', '? 1', name]]);
  if (action !== 'SELECT') trace.push([project ? 'ps.setInt(' : 'ps.setInt(' + (usesName ? 2 : 1), 1, 'Bind student ID ' + id + ' at parameter ' + (usesName ? 2 : 1) + '.', ['ID','Bind',String(id)]]);
  const changedAt = trace.length;
  if (reading) {
    trace.push(['ps.executeQuery', 2, 'Execute the query. The cursor starts before the first returned row.']);
    for (const row of found) trace.push(['rs.next()', 2, 'next() returns true. Read row ' + row.id + ' for ' + row.name + '.', ['Cursor','Read',String(row.id)]]);
    trace.push(['rs.next()', 1, 'next() returns false. Close the ResultSet, statement and connection.']);
  } else trace.push(['ps.executeUpdate()', 2, changed ? action + ' changes one student row.' : action === 'INSERT' ? 'This ID already exists. The conflict clause preserves the old row.' : 'No student has this ID. The affected count is zero.', ['SQL',action,changed?'1 row':'0 rows']]);
  trace.push([project ? 'status.setText(get())' : 'println(run', 0, 'Return the result to the application.', ['Result','Closed',String(updated.length) + ' rows']]);
  return {...walk(sample, output, ['Application','JDBC','Students'], ...trace), rows: updated, changedAt};
}

function managementProgram(id: number, name: string, selected: string) {
  return `import java.awt.*;
import javax.swing.*;
import java.sql.*;

class Demo {
    static String run(String op, int id, String name) throws SQLException {
        boolean writesName = op.equals("INSERT") || op.equals("UPDATE");
        if (id < 1 || id > 9999 || (writesName && (name.isBlank() || name.length() > 24)))
            throw new IllegalArgumentException("Check ID and name");
        try (Connection db = DriverManager.getConnection("jdbc:sqlite:students.db")) {
            try (Statement setup = db.createStatement()) {
                setup.executeUpdate("${schema}");
            }
            String sql;
            switch (op) {
${Object.entries(queries).map(([action,query]) => `                case "${action}": sql = "${query}"; break;`).join('\n')}
                default: throw new IllegalArgumentException("Unknown operation");
            }
            try (PreparedStatement ps = db.prepareStatement(sql)) {
                if (writesName) ps.setString(1, name);
                if (!op.equals("SELECT")) ps.setInt(writesName ? 2 : 1, id);
                if (op.equals("Search") || op.equals("SELECT")) {
                    try (ResultSet rs = ps.executeQuery()) {
                        StringBuilder out = new StringBuilder();
                        while (rs.next()) {
                            out.append(rs.getInt("id")).append(" ")
                               .append(rs.getString("name")).append("\\n");
                        }
                        return out.length() == 0 ? "No rows" : out.toString().trim();
                    }
                }
                int count = ps.executeUpdate();
                return count == 1 ? "1 row changed" : "0 rows changed";
            }
        }
    }

    public static void main(String[] args) {
        EventQueue.invokeLater(() -> {
            JFrame f = new JFrame("Students");
            f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            JTextField number = new JTextField("${id}", 5);
            JTextField student = new JTextField(${jstr(name)}, 14);
            JComboBox<String> action = new JComboBox<>(
                new String[]{"INSERT", "SELECT", "Search", "UPDATE", "DELETE"});
            action.setSelectedItem("${selected}");
            JButton go = new JButton("Run");
            JTextArea status = new JTextArea(6, 30);
            status.setEditable(false);
            JPanel form = new JPanel();
            form.add(new JLabel("ID")); form.add(number);
            form.add(new JLabel("Name")); form.add(student);
            form.add(action); form.add(go);
            go.addActionListener(e -> {
                String op = (String) action.getSelectedItem();
                String raw = number.getText().trim();
                String name = student.getText().trim();
                go.setEnabled(false);
                new SwingWorker<String, Void>() {
                    protected String doInBackground() throws Exception {
                        return Demo.run(op, Integer.parseInt(raw), name);
                    }
                    protected void done() {
                        try { status.setText(get()); }
                        catch (InterruptedException ex) {
                            Thread.currentThread().interrupt();
                            status.setText("Interrupted");
                        } catch (java.util.concurrent.ExecutionException ex) {
                            status.setText(ex.getCause() instanceof IllegalArgumentException
                                ? "Check ID and name" : "Check database and driver");
                        } finally { go.setEnabled(true); }
                    }
                }.execute();
            });
            f.add(form, BorderLayout.NORTH);
            f.add(new JScrollPane(status));
            f.pack(); f.setVisible(true);
        });
    }
}`;
}

const dbImports = 'import java.sql.*;';
const dbUrl = 'jdbc:sqlite::memory:';
export const database: Lesson[] = [
  {
    section: '6.1', slug: 'jdbc', title: 'JDBC and ODBC', diagram: 'database',
    theory: 'JDBC is the standard Java API for relational data access. ODBC is a language-independent driver API often used by native clients. A JDBC driver translates Java calls for a database.',
    syntax: 'DriverManager.getConnection(url)', mistake: 'The JDK supplies JDBC interfaces. A compatible database driver is also required.', practice: 'Which part changes when the application moves to another database?',
    build: () => walk(program(`String url = "${dbUrl}";
try (Connection db = DriverManager.getConnection(url)) {
    System.out.println(db.getMetaData().getDatabaseProductName());
}`, '', dbImports), 'SQLite (with the SQLite JDBC driver)', ['Java API','Driver','Database'],
      ['String url', 0, 'Select an in-memory SQLite database using the URL prefix.'], ['getConnection', 1, 'DriverManager finds a registered driver that recognizes the URL.'],
      ['getMetaData', 2, 'Read the database product name through the connection.']),
  },
  {
    section: '6.2', slug: 'tiers', title: 'Two-tier and three-tier systems', diagram: 'database',
    theory: 'Two-tier clients connect directly through JDBC. In three tiers, a client calls an application service that owns validation and SQL access. The service boundary here is illustrated locally.',
    syntax: 'try (Connection db = DriverManager.getConnection(url))', mistake: 'Keep database credentials on the service side of a three-tier system.',
    practice: 'Which tier should enforce who can edit student records?', fields: [choice('tier','Architecture','Three-tier','Two-tier')],
    build: ({tier}) => {
      const service = tier === 'Three-tier';
      const body = `try (Connection db = DriverManager.getConnection("${dbUrl}")) {
    System.out.println(db.isClosed());
}`;
      return walk(program(service ? 'StudentService.check();' : body, service ? `static class StudentService {
    static void check() throws SQLException {
        ${body.replace(/\n/g,'\n        ')}
    }
}` : '', dbImports), 'false (connection open)', service ? ['Client','Service','Database'] : ['Client','Database'],
        ['void main', 0, 'The client requests a connection check.'], [service ? 'StudentService.check' : 'getConnection', service ? 1 : 0, service ? 'The service owns database access.' : 'The client opens JDBC directly.'],
        ['isClosed', service ? 2 : 1, 'The connection is open inside try and closes automatically afterward.']);
    },
  },
  {
    section: '6.3', slug: 'drivers', title: 'Driver types and DriverManager', diagram: 'database',
    theory: 'Type 1 bridges JDBC to ODBC. Type 2 uses a native database API. Type 3 uses a middleware server. Type 4 speaks a database protocol directly in Java. DriverManager matches a JDBC URL to a registered driver.',
    syntax: 'Driver d = DriverManager.getDriver(url);', mistake: 'The historical JDBC–ODBC bridge is not bundled with modern JDKs.',
    practice: 'Which type requires middleware? Which uses a native library?',
    build: () => walk(program(`String url = "${dbUrl}";
Driver d = DriverManager.getDriver(url);
System.out.println(d.acceptsURL(url));`, '', dbImports), 'true (SQLite JDBC driver installed)', ['URL','Manager','Driver'],
      ['String url', 0, 'Identify the database family.'], ['getDriver', 1, 'Ask registered drivers whether they understand the URL.'], ['acceptsURL', 2, 'Confirm the selected driver accepts the URL.']),
  },
  {
    section: '6.3', slug: 'statements', title: 'Connection and statements', diagram: 'database',
    theory: 'Connection is a database session. Statement runs fixed SQL. PreparedStatement separates the SQL template from its typed parameters. ResultSet exposes rows through a cursor.',
    syntax: 'ps.setInt(1, id); ps.executeQuery();', mistake: 'Parameter positions begin at 1. Move the cursor with next() before reading a row.',
    practice: 'Search for a missing ID. What does the first next() return?', fields: [numberField('id','Student ID',1,1,9999)],
    build: ({id},rows) => databaseWalk('Search',+id,'',rows),
  },
  {
    section: '6.3', slug: 'result-set', title: 'ResultSet navigation', diagram: 'database',
    theory: 'executeQuery returns a result set. next advances one row and reports whether it exists. Use column names or one-based positions to retrieve typed values.',
    syntax: 'while (rs.next()) { rs.getString("name"); }', mistake: 'A forward-only cursor cannot generally be rewound. Run the query again to start over.',
    practice: 'Count the successful next calls before the cursor passes the last row.',
    build: (_,rows) => databaseWalk('SELECT',1,'',rows),
  },
];

export const databaseLabs: Lesson[] = [
  {
    section: '6', slug: 'crud', title: 'Prepared statements and CRUD', requirements, diagram: 'database', fields: databaseFields,
    theory: 'Connect to a student table and perform INSERT, SELECT, UPDATE and DELETE with prepared statements. Each copied program seeds a fresh in-memory table with the starting rows.',
    syntax: 'ps.executeUpdate() · ps.executeQuery()', mistake: 'A zero update count means no row changed. Use a unique ID for each registration.',
    practice: 'Insert ID 3, change its name, search by ID, delete it and check the remaining rows.',
    build: ({action,id,name},rows) => databaseWalk(action,+id,name.trim(),rows),
  },
  {
    section: 'Project', slug: 'management', title: 'Student Management System', requirements: 'Swing, Java 11+ and SQLite JDBC. ' + requirements,
    diagram: 'database', fields: databaseFields,
    theory: 'Register, search, update and delete students from a Swing form. The desktop example uses a local students.db file. The simulator starts with sample rows and stores changes only during this visit.',
    syntax: 'SwingWorker → PreparedStatement → ResultSet',
    mistake: 'Check input before saving. Handle SQL failures separately and avoid blocking the event dispatch thread.',
    practice: 'Register a student, test a duplicate ID and search for a deleted record. Add a course column.',
    guide: ['Create Demo.java and add the SQLite JDBC driver to the runtime classpath.',
      'Build the Swing form in main. Map Register to INSERT and Search to an ID lookup.',
      'In run, validate the ID and name, create the table and bind parameters.',
      'Run the query in doInBackground. Return rows or an affected count to done and handle failed operations.',
      'Start the desktop application with an empty database. Register sample students before testing changes.'],
    build: ({action,id,name},rows) => databaseWalk(action,+id,name.trim(),rows,true),
  },
];
