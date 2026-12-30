import { CheckCircle2, Circle } from 'lucide-react';
import { courseTitle } from '../features/arrays-and-strings/course';
import { countCompleted, queueGroups, queueTopics, sequenceGroups, sequenceTopics, stackApplications, stackTopics, totalCourseTopics, totalSequenceTopics, type CourseTopicId } from '../features/courseProgress';
import { lectures } from '../features/foundations/lectures';
import { applicationsTitle } from '../features/stack/applications/topics';
import { stackTitle } from '../features/stack/stack';
import { listGroups, listTopics } from '../features/linked-list/topics';
import { coreTitle, coreTopics, coreUnits, unitLabel } from '../features/core-java/course';

function TopicList({ topics, completed }: {
  topics: readonly { id: CourseTopicId; title: string }[]; completed: CourseTopicId[];
}) {
  return <ul className="progress-lectures">
    {topics.map(({ id, title }) => {
      const done = completed.includes(id);
      const Icon = done ? CheckCircle2 : Circle;
      return <li key={id}>
        <a href={`#${id}`}>
          <Icon size={19} aria-hidden="true"/>
          <strong>{title}</strong>
          <span>{done ? 'Complete' : 'To do'}</span>
        </a>
      </li>;
    })}
  </ul>;
}

export default function ProgressPage({ completed }: { completed: CourseTopicId[] }) {
  const foundationsComplete = countCompleted(lectures, completed);
  const sequencesComplete = countCompleted(sequenceTopics, completed);
  const appsComplete = countCompleted(stackApplications, completed);
  const stackComplete = countCompleted(stackTopics, completed) + appsComplete;
  const stackTotal = stackTopics.length + stackApplications.length;
  const queueComplete = countCompleted(queueTopics, completed);
  const listComplete = countCompleted(listTopics, completed);
  const coreComplete = countCompleted(coreTopics, completed);
  return <main className="empty-page" id="section-content" tabIndex={-1}>
    <h1>Progress</h1>
    <section className="card progress-card" aria-labelledby="course-progress-title">
      <div className="progress-heading">
        <h2 id="course-progress-title">Course completion</h2>
        <span>{completed.length} of {totalCourseTopics} topics complete</span>
      </div>
      <progress aria-label="Course completion" value={completed.length} max={totalCourseTopics}/>
    </section>
    <section className="card progress-card" aria-labelledby="core-progress-title">
      <div className="progress-heading">
        <h2 id="core-progress-title">{coreTitle}</h2>
        <span>{coreComplete} of {coreTopics.length} topics complete</span>
      </div>
      <progress aria-label={coreTitle + ' progress'} value={coreComplete} max={coreTopics.length}/>
      {coreUnits.map(unit => <details className="course-tree" key={unit.id}>
        <summary>{unitLabel(unit)} <span>{countCompleted(unit.topics, completed)} / {unit.topics.length}</span></summary>
        <TopicList topics={unit.topics} completed={completed}/>
      </details>)}
    </section>
    <section className="card progress-card" aria-labelledby="progress-title">
      <div className="progress-heading">
        <h2 id="progress-title">Foundations</h2>
        <span>{foundationsComplete} of {lectures.length} lectures complete</span>
      </div>
      <progress aria-label="Foundations lecture progress" value={foundationsComplete} max={lectures.length}/>
      <p>Reach the recap to mark a lecture complete on this device.</p>
      <TopicList topics={lectures} completed={completed}/>
    </section>
    <section className="card progress-card" aria-labelledby="sequence-progress-title">
      <div className="progress-heading">
        <h2 id="sequence-progress-title">{courseTitle}</h2>
        <span>{sequencesComplete} of {totalSequenceTopics} topics complete</span>
      </div>
      <progress aria-label={`${courseTitle} progress`} value={sequencesComplete} max={totalSequenceTopics}/>
      <p>Finish the walkthrough or use Mark as completed on a topic. Your progress is saved on this device.</p>
      {sequenceGroups.map(({ id, title, topics }) => {
        const done = countCompleted(topics, completed);
        return <section key={id} className="sequence-progress-group" aria-labelledby={`progress-${id}`}>
          <div className="progress-heading">
            <h3 id={`progress-${id}`}>{title}</h3>
            <span>{done} of {topics.length} topics complete</span>
          </div>
          <progress aria-label={`${title} progress`} value={done} max={topics.length}/>
          <TopicList topics={topics} completed={completed}/>
        </section>;
      })}
    </section>
    <section className="card progress-card" aria-labelledby="stack-progress-title">
      <div className="progress-heading">
        <h2 id="stack-progress-title">{stackTitle}</h2>
        <span>{stackComplete} of {stackTotal} topics complete</span>
      </div>
      <progress aria-label="Stack progress" value={stackComplete} max={stackTotal}/>
      <TopicList topics={stackTopics} completed={completed}/>
      <section className="sequence-progress-group" aria-labelledby="applications-progress-title">
        <div className="progress-heading">
          <h3 id="applications-progress-title">{applicationsTitle}</h3>
          <span>{appsComplete} of {stackApplications.length} applications complete</span>
        </div>
        <progress aria-label={`${applicationsTitle} progress`} value={appsComplete} max={stackApplications.length}/>
        <TopicList topics={stackApplications} completed={completed}/>
      </section>
    </section>
    <section className="card progress-card" aria-labelledby="queue-progress-title">
      <div className="progress-heading">
        <h2 id="queue-progress-title">Queue</h2>
        <span>{queueComplete} of {queueTopics.length} topics complete</span>
      </div>
      <progress aria-label="Queue progress" value={queueComplete} max={queueTopics.length}/>
      {queueGroups.map(({ id, title, topics }) => <details className="course-tree" key={id}>
        <summary>{title} <span>{countCompleted(topics, completed)} / {topics.length}</span></summary>
        <TopicList topics={topics} completed={completed}/>
      </details>)}
    </section>
    <section className="card progress-card" aria-labelledby="list-progress-title">
      <div className="progress-heading">
        <h2 id="list-progress-title">Linked List</h2>
        <span>{listComplete} of {listTopics.length} topics complete</span>
      </div>
      <progress aria-label="Linked List progress" value={listComplete} max={listTopics.length}/>
      {listGroups.map(({ id, title, topics }) => <details className="course-tree" key={id}>
        <summary>{title} <span>{countCompleted(topics, completed)} / {topics.length}</span></summary>
        <TopicList topics={topics} completed={completed}/>
      </details>)}
    </section>
  </main>;
}
