import { useState, type ReactNode } from 'react';
import type { CoreTopic, Values } from '../features/core-java/model';

type Props = {
  topic: CoreTopic; input: Values; fields: ReactNode; execute: () => void; output: string;
  last: number; seek: (step: number) => void;
};

export default function DesktopPreview({ topic, input, fields, execute, output, last, seek }: Props) {
  const [tab, setTab] = useState('Scores');
  const [file, setFile] = useState('');
  const [menu, setMenu] = useState(false);
  const [target, setTarget] = useState('');
  const mode = topic.preview;
  const awt = mode === 'events' || mode === 'awt' || mode === 'menus';
  function dispatch(event: string) {
    if (event === input.event) execute();
  }
  return <section className="card reference-card desktop-preview">
    <div className="rail-heading"><h2>{awt ? 'AWT' : 'Swing'} · desktop preview</h2></div>
    {topic.slug === 'swing' && <table>
      <thead><tr><th>AWT</th><th>Swing</th><th>Role</th></tr></thead>
      <tbody>
        <tr><td>Frame</td><td>JFrame</td><td>Window</td></tr>
        <tr><td>Panel</td><td>JPanel</td><td>Container</td></tr>
        <tr><td>Button</td><td>JButton</td><td>Command</td></tr>
      </tbody>
    </table>}
    <div className="operation-fields">
      {fields}
      {mode === 'awt' && <>
        <label><input type="radio" name="course" defaultChecked/> Java</label>
        <label><input type="radio" name="course"/> DSA</label>
        <button className="action build-button" onClick={execute}>Send</button>
        <textarea aria-label="Log" readOnly value={output ? input.name : ''}/>
      </>}
      {mode === 'events' && <>
        <label className="operation-field operation-short">Text field
          <input value={target} onKeyDown={() => dispatch('KeyEvent')} onChange={event => {
            setTarget(event.target.value); dispatch('TextEvent');
          }}/>
        </label>
        <label><input type="checkbox" onChange={() => dispatch('ItemEvent')}/> Updates</label>
        <button className="action build-button" onMouseEnter={() => dispatch('MouseMotion')}
          onClick={() => { dispatch('ActionEvent'); dispatch('MouseEvent'); }}>Send</button>
        <p className="operation-note">{output ? 'Received ' + output.split(' ')[0] : ({
          ActionEvent: 'Click Send.', ItemEvent: 'Toggle Updates.', KeyEvent: 'Press a key inside the text field.',
          TextEvent: 'Edit the text field.', MouseEvent: 'Click Send.', MouseMotion: 'Move onto Send.',
        } as Record<string, string>)[input.event]}</p>
      </>}
      {mode === 'menus' && <>
        <button className="action" aria-expanded={menu} onClick={() => { setMenu(!menu); seek(0); }}>File</button>
        {menu && <button className="action" onClick={() => { seek(1); setFile('Choose'); }}>Open…</button>}
        {file === 'Choose' ? <div className="operation-fields">
          {['Notes.txt','Marks.csv','Cancel'].map(name => <button key={name} className="action" onClick={() => {
            setFile(name === 'Cancel' ? 'null' : name); setMenu(false); seek(last);
          }}>{name}</button>)}
        </div> : <output>{file}</output>}
      </>}
      {mode === 'swing' && <div className={'layout-example ' + input.layout}>
        {['One','Two','Three','Four'].map((label,i) => <button key={label} type="button" className="action"
          onClick={() => seek(i === 0 ? 1 : last)}>{label}</button>)}
      </div>}
      {mode === 'advanced' && <>
        {['Scores','Topics'].map(name => <button key={name} className={'action' + (name === tab ? ' primary' : '')}
          onClick={() => { setTab(name); seek(name === 'Scores' ? 1 : 2); }}>{name}</button>)}
        {tab === 'Scores' ? <table><thead><tr><th>Name</th><th>Score</th></tr></thead><tbody><tr><td>Asha</td><td>82</td></tr></tbody></table>
          : <details open><summary>Topics</summary><p>Java</p><p>DSA</p></details>}
        <progress title="60 percent complete" aria-label="60 percent complete" max={100} value={60}/>
      </>}
      {mode === 'registration' && <>
        <label><input type="checkbox"/> Updates</label>
        <label><input type="radio" name="mode"/> Online</label>
        <label><input type="radio" name="mode"/> Campus</label>
      </>}
      {(mode === 'registration' || mode === 'calculator') && <>
        <button className="action build-button" onClick={execute}>{mode === 'registration' ? 'Register' : 'Calculate'}</button>
        <output>{output || 'Ready'}</output>
      </>}
    </div>
  </section>;
}
