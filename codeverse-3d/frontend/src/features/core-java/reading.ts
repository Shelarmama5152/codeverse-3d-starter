export type Reading = {
  why: string; concepts: [string, string][]; exam: string; recap: string;
};
type ReadingEntry = [string, string, [string, string][], string, string];

export function readings(entries: ReadingEntry[]): Record<string, Reading> {
  return Object.fromEntries(entries.map(([slug, why, concepts, exam, recap]) => [slug, { why, concepts, exam, recap }]));
}
