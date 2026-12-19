import { create } from 'zustand';

export type DifficultyFilter = 'facil' | 'media' | 'dificil' | null;
export type CostFilter = 'economico' | 'medio' | 'caro' | null;

interface SearchState {
  query: string;
  regionId: string | null; // null = Todas
  mealType: string | null;
  maxMinutes: number | null;
  difficulty: DifficultyFilter;
  cost: CostFilter;
  pantryIngredientIds: string[];
  pantrySearchActive: boolean;
  ignoreDietary: boolean;
  excludedSuggestionsByMeal: Record<string, string[]>;
  setQuery: (query: string) => void;
  setRegionId: (regionId: string | null) => void;
  setMealType: (mealType: string | null) => void;
  setMaxMinutes: (maxMinutes: number | null) => void;
  setDifficulty: (difficulty: DifficultyFilter) => void;
  setCost: (cost: CostFilter) => void;
  togglePantryIngredient: (id: string) => void;
  setPantrySearchActive: (active: boolean) => void;
  clearPantry: () => void;
  setIgnoreDietary: (ignore: boolean) => void;
  clearFilters: () => void;
  pushExcludedSuggestion: (meal: string, recipeId: string) => void;
  getExcludedSuggestions: (meal: string) => string[];
}

export const useSearchStore = create<SearchState>((set, get) => ({
  query: '',
  regionId: null,
  mealType: null,
  maxMinutes: null,
  difficulty: null,
  cost: null,
  pantryIngredientIds: [],
  pantrySearchActive: false,
  ignoreDietary: false,
  excludedSuggestionsByMeal: {},
  setQuery: (query) => set({ query }),
  setRegionId: (regionId) => set({ regionId }),
  setMealType: (mealType) => set({ mealType }),
  setMaxMinutes: (maxMinutes) => set({ maxMinutes }),
  setDifficulty: (difficulty) => set({ difficulty }),
  setCost: (cost) => set({ cost }),
  togglePantryIngredient: (id) =>
    set((state) => {
      const exists = state.pantryIngredientIds.includes(id);
      return {
        pantryIngredientIds: exists
          ? state.pantryIngredientIds.filter((x) => x !== id)
          : [...state.pantryIngredientIds, id],
        pantrySearchActive: false,
      };
    }),
  setPantrySearchActive: (pantrySearchActive) => set({ pantrySearchActive }),
  clearPantry: () => set({ pantryIngredientIds: [], pantrySearchActive: false }),
  setIgnoreDietary: (ignoreDietary) => set({ ignoreDietary }),
  clearFilters: () =>
    set({
      mealType: null,
      maxMinutes: null,
      difficulty: null,
      cost: null,
      regionId: null,
      pantryIngredientIds: [],
      pantrySearchActive: false,
    }),
  pushExcludedSuggestion: (meal, recipeId) =>
    set((state) => {
      const current = state.excludedSuggestionsByMeal[meal] ?? [];
      const next = [...current.filter((id) => id !== recipeId), recipeId].slice(-10);
      return {
        excludedSuggestionsByMeal: {
          ...state.excludedSuggestionsByMeal,
          [meal]: next,
        },
      };
    }),
  getExcludedSuggestions: (meal) => get().excludedSuggestionsByMeal[meal] ?? [],
}));
