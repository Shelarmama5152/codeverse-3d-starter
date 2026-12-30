export const platformCapacity = 6;

export type ArrayBlock = { id: number; value: number };

export function toBlocks(values: number[]): ArrayBlock[] {
  return values.map((value, id) => ({ id, value }));
}

export type TraceStep = {
  line: number;
  title: string;
  explanation: string;
  slots: (ArrayBlock | null)[];
  activeIndices: number[];
  logical?: boolean;
  result?: string;
};

export type ArrayLesson = {
  sample: string;
  sampleLabel: string;
  steps: TraceStep[];
  platformEdit?: boolean;
};
