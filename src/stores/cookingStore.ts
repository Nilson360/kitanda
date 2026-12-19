import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

interface CookProgress {
  stepIndex: number;
  updatedAt: number;
}

interface CookingState {
  servingsByRecipe: Record<string, number>;
  progressByRecipe: Record<string, CookProgress>;
  setServings: (slug: string, servings: number) => void;
  getServings: (slug: string, fallback: number) => number;
  setStepProgress: (slug: string, stepIndex: number) => void;
  getStepProgress: (slug: string) => number | null;
  clearStepProgress: (slug: string) => void;
}

export const useCookingStore = create<CookingState>()(
  persist(
    (set, get) => ({
      servingsByRecipe: {},
      progressByRecipe: {},
      setServings: (slug, servings) =>
        set((state) => ({
          servingsByRecipe: {
            ...state.servingsByRecipe,
            [slug]: Math.max(1, Math.min(200, Math.round(servings))),
          },
        })),
      getServings: (slug, fallback) => get().servingsByRecipe[slug] ?? fallback,
      setStepProgress: (slug, stepIndex) =>
        set((state) => ({
          progressByRecipe: {
            ...state.progressByRecipe,
            [slug]: { stepIndex, updatedAt: Date.now() },
          },
        })),
      getStepProgress: (slug) => {
        const entry = get().progressByRecipe[slug];
        if (!entry) return null;
        if (Date.now() - entry.updatedAt > SIX_HOURS_MS) return null;
        return entry.stepIndex;
      },
      clearStepProgress: (slug) =>
        set((state) => {
          const next = { ...state.progressByRecipe };
          delete next[slug];
          return { progressByRecipe: next };
        }),
    }),
    {
      name: 'kitanda-cooking',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
