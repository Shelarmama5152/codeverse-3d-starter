import { toBlocks, type ArrayLesson } from '../../types/simulation';

export const arrayDemoLesson: ArrayLesson = {
  sampleLabel: 'Main.java',
  sample: [
    'public class Main {',
    '    public static void main(String[] args) {',
    '        int[] numbers = new int[5];',
    '        numbers[0] = 12;',
    '        numbers[1] = 24;',
    '        numbers[2] = 36;',
    '        System.out.println(numbers[2]);',
    '    }',
    '}',
  ].join('\n'),
  steps: [
    { line: 3, title: 'Create an array', explanation: 'Java allocates an integer array with five slots. Each slot starts at the default value 0.', values: [0, 0, 0, 0, 0], activeIndices: [] },
    { line: 4, title: 'Assign the first value', explanation: 'The element at index 0 is updated to 12. Array indexes begin at zero.', values: [12, 0, 0, 0, 0], activeIndices: [0] },
    { line: 5, title: 'Assign the second value', explanation: 'The element at index 1 receives 24. The array keeps each value at a numbered position.', values: [12, 24, 0, 0, 0], activeIndices: [1] },
    { line: 6, title: 'Assign the third value', explanation: 'The element at index 2 receives 36. Notice how only one memory slot changes.', values: [12, 24, 36, 0, 0], activeIndices: [2] },
    { line: 7, title: 'Read an element', explanation: 'Java reads numbers[2]. Since indexing starts at zero, this accesses the third element: 36.', values: [12, 24, 36, 0, 0], activeIndices: [2], result: '36' },
  ].map(({ values, ...step }) => ({ ...step, slots: toBlocks(values) })),
};
