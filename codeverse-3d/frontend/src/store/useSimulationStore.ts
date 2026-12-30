import { create } from 'zustand';
import { arrayDemoLesson } from '../features/simulation/demoTrace';
import { platformCapacity, type ArrayLesson } from '../types/simulation';

type SimulationState = {
  lesson: ArrayLesson;
  currentStep: number;
  selectedIndex: number | null;
  playing: boolean;
  speed: number;
  setLesson: (lesson: ArrayLesson, editIndex?: number) => void;
  selectIndex: (index: number) => void;
  next: () => void;
  previous: () => void;
  reset: () => void;
  setPlaying: (playing: boolean) => void;
  setSpeed: (speed: number) => void;
};

function moveTo(state: SimulationState, index: number) {
  const { steps } = state.lesson;
  const currentStep = Math.max(0, Math.min(index, steps.length - 1));
  return { currentStep };
}

export const useSimulationStore = create<SimulationState>((set) => ({
  lesson: arrayDemoLesson, currentStep: 0, selectedIndex: null, playing: false, speed: 1,
  setLesson: (lesson, editIndex) => set({
    lesson, currentStep: 0, selectedIndex: editIndex ?? null, playing: editIndex !== undefined,
  }),
  selectIndex: (selectedIndex) => {
    if (Number.isInteger(selectedIndex) && selectedIndex >= 0 && selectedIndex < platformCapacity) set({ selectedIndex });
  },
  next: () => set((state) => moveTo(state, state.currentStep + 1)),
  previous: () => set((state) => ({ ...moveTo(state, state.currentStep - 1), playing: false })),
  reset: () => set({ currentStep: 0, selectedIndex: null, playing: false }),
  setPlaying: (playing) => set({ playing }),
  setSpeed: (speed) => set({ speed }),
}));
