import { arrayTabs } from './arrays-and-strings/arrays';
import { courseSections } from './arrays-and-strings/course';
import { stringMethodNames, stringTabs } from './arrays-and-strings/strings';
import { lectures, type LectureId } from './foundations/lectures';
import { stackTabs } from './stack/stack';
import { applicationTopics } from './stack/applications/topics';
import { queueApplications, queueApplicationTitle, queueMethodSections } from './queue/topics';
import { listTopics, type ListTopicId } from './linked-list/topics';
import { coreTopics } from './core-java/course';
import type { CoreId } from './core-java/model';

export const arrayTopics = arrayTabs.map(({ id, ...guide }) => ({ ...guide, id: `arrays/${id}` as const, tab: id }));
export const stringTopics = [
  { id: 'strings/representation', method: undefined, title: stringTabs[0].title } as const,
  ...stringMethodNames.map((method) => ({ id: `strings/${method}` as const, method, title: `${method}()` })),
];

export const sequenceGroups = [
  { ...courseSections[0], topics: arrayTopics },
  { ...courseSections[1], topics: stringTopics },
] as const;

export const sequenceTopics = [...arrayTopics, ...stringTopics];
export const stackTopics = stackTabs.map(({ id, ...guide }) => ({ ...guide, id: `stack/${id}` as const, operation: id }));
export const stackApplications = applicationTopics.map(({ id, ...guide }) => ({
  ...guide, id: `stack/applications/${id}` as const, application: id,
}));
export const queueApplicationTopics = queueApplications.map(({ id, ...guide }) => ({
  ...guide, id: `queue/applications/${id}` as const,
}));
export const queueGroups = [...queueMethodSections, { id: 'applications', title: queueApplicationTitle, topics: queueApplicationTopics }] as const;
export const queueTopics = [...queueMethodSections.flatMap(({ topics }) => topics), ...queueApplicationTopics];
export type QueueTopicId = typeof queueTopics[number]['id'];
export type SequenceTopicId = typeof sequenceTopics[number]['id'];
export type StackTopicId = typeof stackTopics[number]['id'];
export type StackApplicationId = typeof stackApplications[number]['id'];
export type CourseTopicId = LectureId | SequenceTopicId | StackTopicId | StackApplicationId | QueueTopicId | ListTopicId | CoreId;
const courseTopicIds: CourseTopicId[] = [...coreTopics, ...lectures, ...sequenceTopics, ...stackTopics, ...stackApplications, ...queueTopics, ...listTopics].map(({ id }) => id);
export const totalCourseTopics = courseTopicIds.length;
export const totalSequenceTopics = sequenceTopics.length;

export function countCompleted(topics: readonly { id: CourseTopicId }[], completed: readonly CourseTopicId[]) {
  return topics.filter(({ id }) => completed.includes(id)).length;
}

export function addCompleted(current: CourseTopicId[], additions: readonly CourseTopicId[]) {
  const merged = new Set([...current, ...additions]);
  return merged.size === current.length ? current : [...merged];
}

// The original Foundations data already stores a list of topic IDs under this key.
export const progressKey = 'codeverse-foundations-progress';

export function parseProgress(value: string | null): CourseTopicId[] {
  try {
    const saved: unknown = JSON.parse(value ?? '[]');
    return Array.isArray(saved) ? courseTopicIds.filter((id) => saved.includes(id)) : [];
  } catch {
    return [];
  }
}

export function readProgress(): CourseTopicId[] {
  try {
    return parseProgress(window.localStorage.getItem(progressKey));
  } catch {
    return [];
  }
}
