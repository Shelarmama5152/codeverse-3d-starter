import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, FileText, BookOpen, ChevronDown, Coffee, PencilLine, Trophy } from 'lucide-react';
import LectureView from './components/LectureView';
import ArraysAndStringsView from './components/ArraysAndStringsView';
import ProgressPage from './components/ProgressPage';
import StackView from './components/StackView';
import StackApplicationView from './components/StackApplicationView';
import QueueView from './components/QueueView';
import LinkedListView from './components/LinkedListView';
import CoreJavaView, { CoreNavigation } from './components/CoreJavaView';
import { coreUnits } from './features/core-java/course';
import type { CoreId } from './features/core-java/model';
import { listGroups, type ListTopicId } from './features/linked-list/topics';
import SiteHeader, { sections, type Section } from './components/SiteHeader';
import { courseTitle } from './features/arrays-and-strings/course';
import {
  addCompleted, countCompleted, parseProgress, progressKey, queueGroups, readProgress, sequenceGroups, stackApplications, stackTopics, totalCourseTopics,
  type CourseTopicId, type QueueTopicId, type SequenceTopicId, type StackTopicId,
} from './features/courseProgress';
import { lectures } from './features/foundations/lectures';
import { stackTitle } from './features/stack/stack';
import { applicationsTitle } from './features/stack/applications/topics';
import { queueTitle } from './features/queue/topics';
import { appearance, themeDuration, themeStorageKey } from './theme';

const emptySections = {
  Practice: { icon: PencilLine, title: 'No practice sets yet', description: 'Use the interactive walkthroughs in Foundations to try each concept.' },
  Cheatsheets: { icon: FileText, title: 'No cheatsheets yet', description: 'Each Foundations lecture includes a short recap and a read-only Java example.' },
  Challenges: { icon: Trophy, title: 'No challenges yet', description: 'Explore the three Foundations walkthroughs at your own pace.' },
};

function readDarkTheme() {
  try {
    return window.localStorage.getItem(themeStorageKey) === 'dark';
  } catch {
    return false;
  }
}

function EmptySection({ section }: { section: Exclude<Section, 'Learn' | 'Progress'> }) {
  const { icon: Icon, title, description } = emptySections[section];
  return <main className="empty-page" id="section-content" tabIndex={-1}>
    <h1>{section}</h1>
    <section className="card empty-card" aria-labelledby="empty-title">
      <span className="empty-icon"><Icon size={26} aria-hidden="true"/></span>
      <h2 id="empty-title">{title}</h2>
      <p>{description}</p>
      <a className="action primary" href="#big-o">Open Foundations<ArrowRight size={16} aria-hidden="true"/></a>
    </section>
  </main>;
}

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash.slice(1));
  const [dark, setDark] = useState(readDarkTheme);
  const [completed, setCompleted] = useState(readProgress);
  const previousHash = useRef(hash);
  const section = sections.find((item) => item.toLowerCase() === hash) ?? 'Learn';
  const learning = section === 'Learn';
  const lecture = lectures.find(({ id }) => id === hash) ?? lectures[0];
  const [courseRoute, subsection] = hash.split('/');
  const core = ['', 'learn', 'core-java'].includes(courseRoute)
    ? coreUnits.find(unit => unit.id === subsection) ?? coreUnits[0] : undefined;
  const sequenceSection = sequenceGroups.find(({ id }) => id === courseRoute);
  const stackActive = courseRoute === 'stack';
  const queueActive = courseRoute === 'queue';
  const listSection = courseRoute === 'linked-list' ? listGroups.find(({ id }) => id === subsection) ?? listGroups[0] : undefined;
  const queueSection = queueActive ? queueGroups.find(({ id }) => id === subsection) ?? queueGroups[0] : undefined;
  const application = stackActive && subsection === 'applications'
    ? stackApplications.find(({ id }) => id === hash) ?? stackApplications[0]
    : undefined;
  const pageTitle = learning ? (core?.title ?? listSection?.title ?? queueSection?.title ?? application?.title ?? (stackActive ? stackTitle : sequenceSection?.title ?? lecture.title)) : section;
  const markComplete = useCallback((id: CourseTopicId) => {
    setCompleted((current) => addCompleted(current, [id]));
  }, []);

  function selectTopic(id: SequenceTopicId | StackTopicId | QueueTopicId | ListTopicId | CoreId) {
    if (id === hash) return;
    window.history.replaceState(window.history.state, '', `#${id}`);
    previousHash.current = id;
    setHash(id);
  }

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash.slice(1));
    window.addEventListener('hashchange', updateHash);
    return () => window.removeEventListener('hashchange', updateHash);
  }, []);

  useEffect(() => {
    document.title = `${pageTitle} · CodeVerse 3D`;
    if (previousHash.current === hash) return;
    previousHash.current = hash;
    document.getElementById(learning ? 'lesson' : 'section-content')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [hash, learning, pageTitle]);

  useEffect(() => {
    function syncProgress(event: StorageEvent) {
      if (event.key !== progressKey) return;
      setCompleted((current) => addCompleted(current, parseProgress(event.newValue)));
    }
    window.addEventListener('storage', syncProgress);
    return () => window.removeEventListener('storage', syncProgress);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(progressKey);
      const next = JSON.stringify(addCompleted(parseProgress(saved), completed));
      if (next !== saved) window.localStorage.setItem(progressKey, next);
    } catch {
      // Progress still works for the current visit without storage.
    }
  }, [completed]);

  useLayoutEffect(() => {
    const theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.setProperty('--theme-time', `${themeDuration}ms`);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', appearance[theme].chrome);
    try {
      window.localStorage.setItem(themeStorageKey, theme);
    } catch {
      // The current theme still works when storage is unavailable.
    }
  }, [dark]);

  return <div className="app-shell">
    <a className="skip-link" href={learning ? '#lesson' : '#section-content'} onClick={(event) => {
      event.preventDefault();
      document.getElementById(learning ? 'lesson' : 'section-content')?.focus();
    }}>Skip to content</a>
    <SiteHeader section={section} dark={dark} onToggleTheme={() => setDark((value) => !value)}/>

    {learning && <div className="course-layout" id="learn">
      <aside className="sidebar card foundations-sidebar">
        <div className="foundations-heading">
          <span className="course-icon"><Coffee size={25} aria-hidden="true"/></span>
          <div><h2>Java DSA Course</h2><p>Learn Java in interactive 3D</p></div>
        </div>
        <div className="course-trees">
          <CoreNavigation unit={core} activeId={hash} completed={completed}/>
          <details className="course-tree" open>
            <summary><BookOpen size={17} aria-hidden="true"/>02. Foundations<ChevronDown size={15} aria-hidden="true"/></summary>
            <nav className="lecture-links" aria-label="Foundations lectures">
              {lectures.map(({ id, title }) => <a key={id} href={`#${id}`} aria-current={!core && !sequenceSection && !stackActive && !queueActive && !listSection && id === lecture.id ? 'page' : undefined}>
                <span className="lecture-number" aria-hidden="true"></span>
                <span>{id === 'memory-and-references' ? 'Memory and References' : title}</span>
                {completed.includes(id) && <span className="lecture-done"><CheckCircle2 size={15} aria-hidden="true"/><span className="sr-only">Complete</span></span>}
              </a>)}
            </nav>
          </details>
          <details className="course-tree" open>
            <summary><BookOpen size={17} aria-hidden="true"/>03. {courseTitle}<ChevronDown size={15} aria-hidden="true"/></summary>
            <nav className="lecture-links" aria-label={`${courseTitle} sections`}>
              {sequenceGroups.map(({ id, title, topics }) => <a key={id} href={`#${id}`} aria-current={id === sequenceSection?.id ? 'page' : undefined}>
                <span className="lecture-number" aria-hidden="true"></span><span>{title}</span>
                {countCompleted(topics, completed) === topics.length && <span className="lecture-done">
                  <CheckCircle2 size={15} aria-hidden="true"/><span className="sr-only">Complete</span>
                </span>}
              </a>)}
            </nav>
          </details>
          <details className="course-tree" open>
            <summary><BookOpen size={17} aria-hidden="true"/>04. {stackTitle}<ChevronDown size={15} aria-hidden="true"/></summary>
            <nav className="lecture-links" aria-label={`${stackTitle} section`}>
              <a href="#stack" aria-current={stackActive && !application ? 'page' : undefined}>
                <span className="lecture-number" aria-hidden="true"></span><span>{stackTitle}</span>
                {countCompleted(stackTopics, completed) === stackTopics.length && <span className="lecture-done">
                  <CheckCircle2 size={15} aria-hidden="true"/><span className="sr-only">Complete</span>
                </span>}
              </a>
            </nav>
            <details className="stack-application-tree" open={application ? true : undefined}>
              <summary>{applicationsTitle}<ChevronDown size={15} aria-hidden="true"/></summary>
              <nav className="lecture-links" aria-label={applicationsTitle}>
                {stackApplications.map(({ id, title }) => <a key={id} href={`#${id}`} aria-current={id === application?.id ? 'page' : undefined}>
                  <span className="lecture-number" aria-hidden="true"></span><span>{title}</span>
                  {completed.includes(id) && <span className="lecture-done">
                    <CheckCircle2 size={15} aria-hidden="true"/><span className="sr-only">Complete</span>
                  </span>}
                </a>)}
              </nav>
            </details>
          </details>
          <details className="course-tree" open>
            <summary><BookOpen size={17} aria-hidden="true"/>05. {queueTitle}<ChevronDown size={15} aria-hidden="true"/></summary>
            <nav className="lecture-links" aria-label="Queue sections">
              {queueGroups.map(({ id, title, topics }) => <a key={id} href={`#queue/${id}`}
                className={id === 'input-restricted' || id === 'output-restricted' ? 'queue-subsection' : undefined}
                aria-current={id === queueSection?.id ? 'page' : undefined}>
                <span className="lecture-number" aria-hidden="true"></span><span>{title}</span>
                {countCompleted(topics, completed) === topics.length && <span className="lecture-done">
                  <CheckCircle2 size={15} aria-hidden="true"/><span className="sr-only">Complete</span>
                </span>}
              </a>)}
            </nav>
          </details>
          <details className="course-tree" open>
            <summary><BookOpen size={17} aria-hidden="true"/>06. Linked List<ChevronDown size={15} aria-hidden="true"/></summary>
            <nav className="lecture-links" aria-label="Linked List sections">
              {listGroups.map(({ id, title, topics }) => <a key={id} href={`#linked-list/${id}`} aria-current={id === listSection?.id ? 'page' : undefined}>
                <span className="lecture-number" aria-hidden="true"></span><span>{title}</span>
                {countCompleted(topics, completed) === topics.length && <span className="lecture-done">
                  <CheckCircle2 size={15} aria-hidden="true"/><span className="sr-only">Complete</span>
                </span>}
              </a>)}
            </nav>
          </details>
        </div>
        <div className="sidebar-progress"><span>Course progress</span><strong>{completed.length} / {totalCourseTopics}</strong>
          <progress aria-label="Course progress" value={completed.length} max={totalCourseTopics}/>
        </div>
      </aside>
      {core ? <CoreJavaView unit={core} activeId={hash} dark={dark} completed={completed} onComplete={markComplete} onTopicChange={selectTopic}/>
        : listSection ? <LinkedListView key={listSection.id} section={listSection} activeId={hash} dark={dark} completed={completed} onComplete={markComplete} onTopicChange={selectTopic}/>
        : queueSection ? <QueueView sectionId={queueSection.id} activeId={hash} dark={dark} completed={completed} onComplete={markComplete} onTopicChange={selectTopic}/>
        : sequenceSection ? <ArraysAndStringsView key={sequenceSection.id} section={sequenceSection.id} activeId={hash}
        dark={dark} completed={completed} onComplete={markComplete} onTopicChange={selectTopic}/>
        : application ? <StackApplicationView key={application.id} topic={application} dark={dark}
            completed={completed.includes(application.id)} onComplete={markComplete}/>
          : stackActive ? <StackView activeId={hash} dark={dark} completed={completed} onComplete={markComplete} onTopicChange={selectTopic}/>
            : <LectureView key={lecture.id} lecture={lecture} dark={dark} onComplete={markComplete}/>}
    </div>}

    {section === 'Progress' && <ProgressPage completed={completed}/>}
    {section !== 'Learn' && section !== 'Progress' && <EmptySection section={section}/>}
  </div>;
}
