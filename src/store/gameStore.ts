import { create } from 'zustand';
import type { Judgment, GameNote } from '../types';
import { SCORE_VALUES, MAX_COMBO_MULTIPLIER } from '../constants';

interface GameState {
  score: number;
  combo: number;
  maxCombo: number;
  judgments: Record<Judgment, number>;
  totalNotes: number;
  isPlaying: boolean;
  isFinished: boolean;
  lastJudgment: Judgment | null;
  lastJudgmentTime: number;
  gameNotes: GameNote[];

  // Actions
  addJudgment: (judgment: Judgment) => void;
  setGameNotes: (notes: GameNote[]) => void;
  startGame: () => void;
  endGame: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  score: 0,
  combo: 0,
  maxCombo: 0,
  judgments: { perfect: 0, great: 0, good: 0, miss: 0 },
  totalNotes: 0,
  isPlaying: false,
  isFinished: false,
  lastJudgment: null,
  lastJudgmentTime: 0,
  gameNotes: [],

  addJudgment: (judgment) => {
    set((state) => {
      const newJudgments = { ...state.judgments, [judgment]: state.judgments[judgment] + 1 };
      const isMiss = judgment === 'miss';
      const newCombo = isMiss ? 0 : state.combo + 1;
      const multiplier = Math.min(Math.floor(newCombo / 10) + 1, MAX_COMBO_MULTIPLIER);
      const points = SCORE_VALUES[judgment] * multiplier;

      return {
        judgments: newJudgments,
        combo: newCombo,
        maxCombo: Math.max(state.maxCombo, newCombo),
        score: state.score + points,
        lastJudgment: judgment,
        lastJudgmentTime: Date.now(),
      };
    });
  },

  setGameNotes: (notes) => set({ gameNotes: notes, totalNotes: notes.length }),

  startGame: () => set({ isPlaying: true, isFinished: false }),

  endGame: () => set({ isPlaying: false, isFinished: true }),

  resetGame: () => set({
    score: 0,
    combo: 0,
    maxCombo: 0,
    judgments: { perfect: 0, great: 0, good: 0, miss: 0 },
    totalNotes: 0,
    isPlaying: false,
    isFinished: false,
    lastJudgment: null,
    lastJudgmentTime: 0,
    gameNotes: [],
  }),
}));

// Grade calculation
export function getGrade(state: GameState): string {
  const total = state.totalNotes;
  if (total === 0) return 'D';
  const accuracy = (state.judgments.perfect * 1.0 + state.judgments.great * 0.7 + state.judgments.good * 0.4) / total;
  if (accuracy >= 0.95) return 'S';
  if (accuracy >= 0.85) return 'A';
  if (accuracy >= 0.70) return 'B';
  if (accuracy >= 0.50) return 'C';
  return 'D';
}
