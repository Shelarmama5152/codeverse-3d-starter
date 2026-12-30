import { useState } from 'react';
import { reviews, type Question } from '../features/core-java/practice';
import type { Unit } from '../features/core-java/model';
import { codingSolutions } from '../features/core-java/coding-solutions';

function Choices({ questions, test = false }: { questions: Question[]; test?: boolean }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const result = questions.filter((question, index) => answers[index] === question[2]).length;
  return <>
    {questions.map(([prompt, options, answer, explanation], index) => <fieldset className="core-question" key={prompt}>
      <legend>{prompt}</legend>
      {options.map((option, choice) => <label key={option}>
        <input type="radio" name={(test ? 'test-' : 'practice-') + index} checked={answers[index] === choice}
          disabled={checked} onChange={() => setAnswers(current => ({ ...current, [index]: choice }))}/>{option}
      </label>)}
      {(checked || (!test && answers[index] !== undefined)) && <p role="status">
        <strong>{answers[index] === answer ? 'Correct. ' : 'Correct answer: ' + options[answer] + '. '}</strong>{explanation}
      </p>}
    </fieldset>)}
    {test && <div className="operation-fields">
      <button className="action primary" disabled={checked || Object.keys(answers).length !== questions.length} onClick={() => setChecked(true)}>Check answers</button>
      {checked && <>
        <p role="status">Score {result} / {questions.length}</p>
        <button className="action" onClick={() => { setAnswers({}); setChecked(false); }}>Try again</button>
      </>}
    </div>}
  </>;
}

export default function CoreReview({ unit }: { unit: Unit }) {
  const review = reviews[unit.id];
  return <article className="core-reading" aria-labelledby="review-heading">
    <section className="card reference-card">
      <h2 id="review-heading">Unit practice</h2>
      <h3>Multiple choice</h3>
      <Choices questions={review.questions}/>
    </section>
    {review.exercises.map(([kind, prompt, response, snippet]) => <section className="card reference-card" key={kind}>
      <h2>{kind}</h2>
      <p>{prompt}</p>
      {snippet && <pre><code>{snippet}</code></pre>}
      <label className="operation-field">Your answer
        <textarea rows={kind === 'Coding' ? 6 : 3} spellCheck={kind !== 'Coding'}/>
      </label>
      <details><summary>Show worked answer</summary><p>{response}</p>
        {kind === 'Coding' && <pre><code>{codingSolutions[unit.id]}</code></pre>}
      </details>
    </section>)}
    <section className="card reference-card">
      <h2>Unit revision test</h2>
      <p>Answer all four questions to see your score and explanations.</p>
      <Choices questions={review.test} test/>
    </section>
  </article>;
}
