import { basics, basicLabs } from './basics';
import { objects, objectLabs } from './objects';
import { concurrency, threadLabs } from './threads';
import { desktop, desktopLabs } from './desktop';
import { network, networkLabs } from './network';
import { database, databaseLabs } from './database';
import type { Lesson, Unit } from './model';

function unit(id: string, title: string, lessons: Lesson[], hours?: number): Unit {
  return { id, title, hours, topics: lessons.map(topic => ({ ...topic, id: `core-java/${id}/${topic.slug}` })) };
}

export const coreTitle = 'Core Java Programming';
export const coreUnits = [
  unit('1', 'Basic Java Programming', basics, 14),
  unit('2', 'Inheritance, Interfaces and Packages', objects, 10),
  unit('3', 'Exception Handling and Multithreading', concurrency, 10),
  unit('4', 'AWT, Swing and Event Handling', desktop, 12),
  unit('5', 'Basics of Network Programming', network, 6),
  unit('6', 'Database Connectivity using JDBC', database, 8),
  unit('practicals', 'Practicals', [...basicLabs, ...objectLabs, ...threadLabs, ...desktopLabs, ...networkLabs, ...databaseLabs]),
];
export const coreTopics = coreUnits.flatMap(unit => unit.topics);
export const unitLabel = (unit: Unit) => unit.hours ? `Unit ${unit.id} · ${unit.title}` : unit.title;
export const sectionLabel = (topic: Lesson) => topic.section === 'Project' ? 'Mini-project' :
  topic.requirements ? 'Unit ' + topic.section : topic.section;
