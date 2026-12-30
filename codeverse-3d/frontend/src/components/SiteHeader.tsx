import { useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Box, ChartNoAxesColumnIncreasing, Code2, GraduationCap, Moon, Search, Sun, Trophy, X } from 'lucide-react';
import { lectures } from '../features/foundations/lectures';
import { courseSections, courseTitle } from '../features/arrays-and-strings/course';
import { stackTitle } from '../features/stack/stack';
import { applicationsTitle } from '../features/stack/applications/topics';
import { queueApplicationTopics, stackApplications } from '../features/courseProgress';
import { queueMethodSections, queueTitle } from '../features/queue/topics';
import { listGroups } from '../features/linked-list/topics';
import { coreTitle, coreUnits, unitLabel } from '../features/core-java/course';

export const sections = ['Learn', 'Practice', 'Cheatsheets', 'Challenges', 'Progress'] as const;
export type Section = typeof sections[number];

const navIcons = { Learn: GraduationCap, Practice: Code2, Cheatsheets: BookOpen, Challenges: Trophy, Progress: ChartNoAxesColumnIncreasing };
const searchEntries = [
  ...coreUnits.filter(unit => unit.hours).map(unit => ({
    id: 'core-java/' + unit.id + '/review', title: 'Unit ' + unit.id + ' practice and revision test',
    group: coreTitle, keywords: unit.title + ' MCQ quiz coding exercises debugging',
  })),
  ...coreUnits.flatMap(unit => unit.topics.map(topic => ({
    id: topic.id, title: topic.title, group: coreTitle + ' · ' + unitLabel(unit),
    keywords: [topic.section, topic.theory, topic.syntax, topic.mistake, topic.requirements, topic.slug].join(' '),
  }))),
  ...lectures.map((lecture) => ({ ...lecture, group: 'Foundations lecture' })),
  ...courseSections.map((entry) => ({ ...entry, group: courseTitle })),
  { id: 'stack', title: stackTitle, group: 'Stack walkthroughs', keywords: 'LIFO representation push pop peek display isEmpty size search isFull ArrayStack array capacity overflow underflow' },
  ...stackApplications.map(({ id, title, keywords }) => ({ id, title, keywords, group: applicationsTitle })),
  ...queueMethodSections.map(({ id, title, intro, topics }) => ({
    id: `queue/${id}`, title, group: queueTitle, keywords: `${intro} ${topics.map(({ operation }) => operation).join(' ')}`,
  })),
  ...queueApplicationTopics.map(({ id, title, theory }) => ({ id, title, group: 'Applications of Queue', keywords: theory })),
  ...listGroups.flatMap(section => section.topics.map(({ id, title, theory, method }) => ({
    id, title: method === 'representation' ? section.title : title,
    group: method === 'representation' ? 'Linked List' : section.title,
    keywords: `linkedlist ${method} ${theory}`,
  }))),
];

type SiteHeaderProps = {
  section: Section;
  dark: boolean;
  onToggleTheme: () => void;
};

export default function SiteHeader({ section, dark, onToggleTheme }: SiteHeaderProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const words = query.toLowerCase().trim().split(/\s+/);
  const matches = searchEntries.filter(({ title, keywords, group }) => {
    const text = `${title} ${keywords} ${group}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  function openSearch() {
    setQuery('');
    dialog.current?.showModal();
    input.current?.focus();
  }

  return <header className="site-header">
    <div className="topbar">
      <a className="brand" href="#learn">
        <span className="brand-mark"><Box size={29} aria-hidden="true"/></span>
        <span>CodeVerse <b>3D</b></span>
      </a>
      <nav className="primary-nav" aria-label="Main navigation">
        {sections.map((label) => {
          const Icon = navIcons[label];
          return <a key={label} href={`#${label.toLowerCase()}`}
          aria-current={section === label ? 'page' : undefined}><Icon size={17} aria-hidden="true"/>{label}</a>;
        })}
      </nav>
      <div className="header-actions">
        <button type="button" className="search-trigger" aria-label="Search lessons" aria-haspopup="dialog" onClick={openSearch}>
          <Search size={17} aria-hidden="true"/><span>Search</span>
        </button>
        <button type="button" className="theme-toggle theme-control" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={onToggleTheme}>
          <span className="theme-icons" aria-hidden="true">
            <Moon className="theme-moon" size={18}/>
            <Sun className="theme-sun" size={18}/>
          </span>
        </button>
      </div>
    </div>

    <dialog className="search-dialog" ref={dialog} aria-labelledby="search-title"
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="search-content">
        <div className="search-heading">
          <h2 id="search-title">Search the course</h2>
          <button type="button" className="theme-toggle" aria-label="Close search" onClick={() => dialog.current?.close()}>
            <X size={18} aria-hidden="true"/>
          </button>
        </div>
        <label className="search-field">
          <Search size={18} aria-hidden="true"/>
          <input type="search" ref={input} value={query} placeholder="Try Big O, arrays, or strings" aria-label="Search the course"
            onChange={(event) => setQuery(event.target.value)}/>
        </label>
        {matches.length > 0 ? <ul className="search-results">
          {matches.map(({ id, title, group }) => <li key={id}>
            <a href={`#${id}`} onClick={() => dialog.current?.close()}>
              <BookOpen size={18} aria-hidden="true"/>
              <span><strong>{title}</strong><small>{group}</small></span>
              <ArrowUpRight size={16} aria-hidden="true"/>
            </a>
          </li>)}
        </ul> : <p className="search-empty" role="status">No matching course topics.</p>}
      </div>
    </dialog>
  </header>;
}
