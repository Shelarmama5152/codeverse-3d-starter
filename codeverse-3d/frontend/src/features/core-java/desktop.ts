import { arithmetic, calculatorMethod, calculate } from './basics';
import { choice, jstr, program, textField, walk, type Lesson } from './model';

const layouts = choice('layout', 'Layout', 'FlowLayout', 'BorderLayout', 'GridLayout', 'GridBagLayout');
const person = textField('name', 'Name', 'Asha', 18);
const course = choice('course', 'Course', 'Java', 'DSA');
const events = {
  ActionEvent: ['ActionListener', 'send.addActionListener(e -> report("ActionEvent"));', 'Click Send to fire a command.'],
  ItemEvent: ['ItemListener', 'check.addItemListener(e -> report("ItemEvent"));', 'Toggle a checkbox to change its state.'],
  TextEvent: ['TextListener', 'text.addTextListener(e -> report("TextEvent"));', 'Edit the AWT TextField to change its content.'],
  KeyEvent: ['KeyListener', `text.addKeyListener(new KeyAdapter() {
    public void keyPressed(KeyEvent e) { report("KeyEvent"); }
});`, 'Press a key while the text field has focus.'],
  MouseEvent: ['MouseListener', `send.addMouseListener(new MouseAdapter() {
    public void mouseClicked(MouseEvent e) { report("MouseEvent"); }
});`, 'Click the button to generate a mouse click.'],
  MouseMotion: ['MouseMotionListener', `send.addMouseMotionListener(new MouseMotionAdapter() {
    public void mouseMoved(MouseEvent e) { report("MouseEvent"); }
});`, 'Move the pointer over the button. Motion listeners also receive MouseEvent.'],
};
export const eventNames = Object.keys(events);

function windowCode(body: string, swing = true, members = '') {
  const setup = swing ? `JFrame f = new JFrame("Demo");
f.setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE);` : `Frame f = new Frame("Demo");
f.addWindowListener(new WindowAdapter() {
    public void windowClosing(WindowEvent e) { f.dispose(); }
});`;
  const inside = [setup, body, 'f.pack();', 'f.setVisible(true);'].join('\n').replace(/\n/g, '\n    ');
  return program(`EventQueue.invokeLater(() -> {
    ${inside}
});`, members, 'import java.awt.*;\nimport java.awt.event.*;' + (swing ? '\nimport javax.swing.*;' : ''));
}

const eventWalk: Lesson['build'] = ({ event }) => {
  const [listener, subscription, action] = events[event as keyof typeof events];
  const type = event === 'MouseMotion' ? 'MouseEvent' : event;
  return walk(windowCode(`f.setLayout(new FlowLayout());
TextField text = new TextField(10);
Checkbox check = new Checkbox("Updates");
Button send = new Button("Send");
f.add(text); f.add(check); f.add(send);
${subscription}`, false, 'static void report(String event) { System.out.println(event); }'), type + ' per matching event', ['Source', type, 'Listener'],
    [subscription.split('\n')[0], 0, 'Register the ' + listener + ' with the source. An adapter implements the interface for multi-method listeners.'],
    [subscription.split('\n')[0], 1, action], ['static void report', 2, 'The callback forwards the event name to report.']);
};

export const desktop: Lesson[] = [
  {
    section: '4.1', slug: 'awt', title: 'AWT containers and controls', preview: 'awt', fields: [person],
    theory: 'AWT uses native peers for standard controls. Window is a top-level container. Frame adds a title and border. Panel groups components. Label shows text, TextField accepts one line and TextArea accepts several. CheckboxGroup makes checkboxes exclusive.',
    syntax: 'Panel p = new Panel(); p.add(new Button("Send"));', mistake: 'A Panel needs a top-level window to appear on screen.',
    practice: 'Add a second option to the group. Can both options be selected?',
    build: ({name}) => walk(windowCode(`Panel p = new Panel();
p.add(new Label("Name"));
TextField input = new TextField(${jstr(name)}, 12);
p.add(input);
CheckboxGroup group = new CheckboxGroup();
p.add(new Checkbox("Java", group, true));
p.add(new Checkbox("DSA", group, false));
TextArea log = new TextArea(2, 14);
Button send = new Button("Send");
send.addActionListener(e -> log.setText(input.getText()));
p.add(send); p.add(log);
f.add(p);`, false), 'Send copies ' + name + ' into the text area.', ['Frame', 'Panel', 'Controls'],
      ['Frame f', 0, 'Create a decorated window.'], ['Panel p', 1, 'Group the controls in a panel.'], ['CheckboxGroup group', 2, 'Only one course can be selected.'], ['send.add', 2, 'On Send, copy the field value into the text area.']),
  },
  {
    section: '4.2', slug: 'layouts', title: 'Layout managers', preview: 'swing', fields: [layouts],
    theory: 'FlowLayout wraps components in order. BorderLayout assigns regions. GridLayout uses equal cells. GridBagLayout uses constraints for flexible cells and spans.',
    syntax: 'panel.setLayout(new GridLayout(2, 2));', mistake: 'With BorderLayout specify regions. Multiple additions to the same region compete for its space.',
    practice: 'Compare the four layouts. Which gives each control equal width?',
    build: ({layout}) => {
      const border = layout === 'BorderLayout', bag = layout === 'GridBagLayout';
      const adds = ['One','Two','Three','Four'].map((label, i) => {
        const constraint = border ? ', BorderLayout.' + ['NORTH','WEST','CENTER','SOUTH'][i] : bag ? ', c' : '';
        const cell = bag ? `c.gridx = ${i%2}; c.gridy = ${Math.floor(i/2)}; c.weightx = ${i%2+1};\n` : '';
        return cell + `p.add(new JButton("${label}")${constraint});`;
      });
      return walk(windowCode(`JPanel p = new JPanel(new ${layout}(${layout === 'GridLayout' ? '2, 2' : ''}));
${bag ? 'GridBagConstraints c = new GridBagConstraints();\nc.fill = GridBagConstraints.HORIZONTAL;\n' : ''}${adds.join('\n')}
f.add(p);`), 'Four buttons arranged by ' + layout, ['Container', 'Manager', 'Controls'],
        ['JPanel p', 0, 'Create the panel with the selected layout.'], ['"One"', 1, 'The manager decides where the first button goes.'],
        ['"Four"', 2, 'Compare the final arrangement by changing the layout.']);
    },
  },
  {
    section: '4.2', slug: 'menus', title: 'Menus and FileDialog', preview: 'menus',
    theory: 'A MenuBar holds menus. A Menu groups commands. Selecting a MenuItem can open a native FileDialog to choose a file.',
    syntax: 'new FileDialog(frame, "Open", FileDialog.LOAD)', mistake: 'On cancel getFile() may return null. Choosing a file does not read it.',
    practice: 'Add a Save command using FileDialog.SAVE.',
    build: () => walk(windowCode(`MenuBar bar = new MenuBar();
Menu file = new Menu("File");
MenuItem open = new MenuItem("Open");
open.addActionListener(e -> {
    FileDialog picker = new FileDialog(f, "Open", FileDialog.LOAD);
    picker.setVisible(true);
    System.out.println(picker.getFile());
});
file.add(open); bar.add(file); f.setMenuBar(bar);
f.setPreferredSize(new Dimension(300, 150));`, false), 'Open shows a file chooser. Cancelling prints null.', ['MenuBar', 'File', 'FileDialog'],
      ['MenuBar bar', 0, 'Build the menu bar.'], ['MenuItem open', 1, 'Register the Open command under File.'], ['picker.setVisible', 2, 'The browser preview uses sample names only.']),
  },
  {
    section: '4.3', slug: 'swing', title: 'AWT and Swing', preview: 'swing', fields: [layouts],
    theory: 'Swing builds on AWT and offers mostly lightweight components, pluggable look and feel and richer models. JFrame remains a top-level native window. Both toolkits use an event dispatch thread.',
    syntax: 'EventQueue.invokeLater(() -> { … });', mistake: 'Long-running tasks on the event dispatch thread freeze the interface.',
    practice: 'Identify the Swing equivalents of Frame, Panel and Button.',
    build: input => desktop[1].build(input, []),
  },
  {
    section: '4.4', slug: 'controls', title: 'Swing form controls', preview: 'registration', fields: [person, course],
    theory: 'A JLabel can display an Icon. JTextField accepts text, JComboBox offers choices and JButton sends an action. JCheckBox toggles independently. ButtonGroup makes JRadioButton choices exclusive.',
    syntax: 'button.addActionListener(e -> …);', mistake: 'Adding radio buttons to a panel alone does not group them.',
    practice: 'Add a third course to the combo box.',
    build: ({name,course}) => walk(windowCode(`f.setLayout(new FlowLayout());
Icon icon = UIManager.getIcon("OptionPane.informationIcon");
f.add(new JLabel("Name", icon, JLabel.LEFT));
JTextField name = new JTextField(${jstr(name)}, 12);
JComboBox<String> course = new JComboBox<>(new String[]{"Java", "DSA"});
course.setSelectedItem("${course}");
f.add(name); f.add(course);
f.add(new JCheckBox("Updates"));
ButtonGroup group = new ButtonGroup();
for (String mode : new String[]{"Online", "Campus"}) {
    JRadioButton radio = new JRadioButton(mode);
    group.add(radio); f.add(radio);
}
JButton save = new JButton("Register");
JLabel result = new JLabel("Ready");
save.addActionListener(e -> {
    String text = name.getText().trim();
    result.setText(text.isEmpty() ? "Name required" : text + " / " + course.getSelectedItem());
    f.pack();
});
f.add(save); f.add(result);`), name.trim() + ' / ' + course, ['Form', 'ActionEvent', 'Result'],
      ['JTextField name', 0, 'Collect the name and course.'], ['ButtonGroup group', 0, 'Group the attendance choices.'],
      ['save.addAction', 1, 'Click Register to invoke the listener.'], ['result.setText', 2, 'Validate the name and update the result label.']),
  },
  {
    section: '4.5', slug: 'advanced', title: 'Tabs, trees and tables', preview: 'advanced',
    theory: 'JTabbedPane switches views. JScrollPane supplies scrolling. JTree displays a hierarchy and JTable displays rows. JProgressBar communicates progress. Tooltips explain controls on hover.',
    syntax: 'tabs.addTab("Scores", new JScrollPane(table));', mistake: 'Place a JTable inside a JScrollPane so the column header appears.',
    practice: 'Add a second row and set the progress bar to 100.',
    build: () => walk(windowCode(`JTabbedPane tabs = new JTabbedPane();
JTable scores = new JTable(new Object[][]{{"Asha", 82}}, new String[]{"Name", "Score"});
tabs.addTab("Scores", new JScrollPane(scores));
tabs.addTab("Topics", new JScrollPane(new JTree(new String[]{"Java", "DSA"})));
JProgressBar bar = new JProgressBar(0, 100);
bar.setValue(60);
bar.setToolTipText("60 percent complete");
f.add(tabs); f.add(bar, BorderLayout.SOUTH);`), 'Scores and Topics tabs with 60% progress', ['Tabs', 'Views', 'Progress'],
      ['JTabbedPane tabs', 0, 'Create the tab container.'], ['tabs.addTab("Scores', 1, 'Wrap the table in a scroll pane.'], ['new JTree', 1, 'Add the tree as another view.'], ['bar.setValue', 2, 'Show 60 percent with a tooltip.']),
  },
  {
    section: '4.6', slug: 'delegation', title: 'Event delegation', preview: 'events', fields: [choice('event', 'Event', ...eventNames)],
    theory: 'The source creates an event describing a user action. Registered listeners receive callbacks. This separation is the delegation event model.',
    syntax: 'source.addActionListener(listener);', mistake: 'Creating a listener is only the first step. Register it with the source.',
    practice: 'Click Send. Which object is the source and which handles the action?', build: eventWalk,
  },
  {
    section: '4.7', slug: 'events', title: 'Event classes', preview: 'events', fields: [choice('event', 'Event', ...eventNames)],
    theory: 'ActionEvent represents a command, ItemEvent a selection change, KeyEvent a keyboard action, MouseEvent a click or motion and TextEvent an AWT text change.',
    syntax: 'event.getSource()', mistake: 'A mouse click and a button command are different events. Keyboard activation can trigger a command too.',
    practice: 'Which event would capture pasted text in an AWT TextField?', build: eventWalk,
  },
  {
    section: '4.8', slug: 'listeners', title: 'Listener interfaces', preview: 'events', fields: [choice('event', 'Event', ...eventNames)],
    theory: 'ActionListener handles commands, ItemListener handles selection, KeyListener handles keys and TextListener handles AWT text changes. MouseListener handles clicks and entry or exit. MouseMotionListener handles moves and drags.',
    syntax: 'addMouseMotionListener(new MouseMotionAdapter() { … })', mistake: 'Swing text components use a DocumentListener for document changes. TextListener belongs to AWT text controls.',
    practice: 'Compare a mouse move with a mouse click. Which listener receives each?', build: eventWalk,
  },
];

export const desktopLabs: Lesson[] = [
  {
    section: '4', slug: 'swing-calculator', title: 'Swing calculator', preview: 'calculator', fields: arithmetic,
    theory: 'Connect operand fields and an operator selector to a calculation button.', requirements: 'A graphical JDK environment, two integer fields and a listener.',
    syntax: 'button.addActionListener(e -> …);', mistake: 'Handle invalid numbers before displaying a result.', practice: 'Add a Clear button that resets all fields.',
    build: ({a,b,op}) => walk(windowCode(`f.setLayout(new FlowLayout());
JTextField a = new JTextField("${+a}", 5);
JTextField b = new JTextField("${+b}", 5);
JComboBox<String> ops = new JComboBox<>(new String[]{"+", "-", "*", "/"});
ops.setSelectedItem("${op}");
JButton go = new JButton("Calculate");
JLabel result = new JLabel("Ready");
go.addActionListener(e -> {
    try {
        int x = Integer.parseInt(a.getText());
        int y = Integer.parseInt(b.getText());
        result.setText(calc(x, (String) ops.getSelectedItem(), y));
    } catch (NumberFormatException bad) {
        result.setText("Use integers");
    }
    f.pack();
});
f.add(a); f.add(ops); f.add(b); f.add(go); f.add(result);`, true, calculatorMethod), calculate(+a, op, +b), ['Fields', 'ActionEvent', 'Result'],
      ['JTextField a', 0, 'Read both operands.'], ['go.addAction', 1, 'Calculate triggers the registered listener.'], ['case "' + op, 2, 'Compute the integer result.'], ['result.setText(calc', 2, 'Write the answer to the result label.']),
  },
  { ...desktop[4], section: '4', slug: 'registration', title: 'Student registration form',
    requirements: 'Swing controls, a layout manager and an action listener.', theory: 'Build a form with a name, course and grouped attendance options. Validate the name before showing the registration.',
    practice: 'Include the selected attendance option in the confirmation.' },
];
