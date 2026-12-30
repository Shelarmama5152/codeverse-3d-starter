export const courseTitle = 'Arrays & Strings';
export const courseSections = [
  { id: 'arrays', title: 'Arrays', keywords: 'representation insertion deletion traversal sorting bubble selection int' },
  { id: 'strings', title: 'Strings', keywords: 'representation methods immutable length charAt substring equals equalsIgnoreCase toUpperCase toLowerCase trim replace contains indexOf split startsWith endsWith' },
] as const;

export type CourseSection = typeof courseSections[number]['id'];
export type TopicGuide = { theory: string; use: string; tip: string };
export type LessonTab = { id: string; title: string } & TopicGuide;

export type Cell = { id: number; text: string; copyFrom?: number };

export type Row = {
  cells: (Cell | null)[];
  active?: number[];
  offset?: number;
  label?: string;
  emptySlot?: string;
};

export type DemoStep = {
  line: number;
  title: string;
  explanation: string;
  rows: Row[];
  result?: string;
};

export type Demo = { sample: string; steps: DemoStep[]; expectedOutput?: string };
