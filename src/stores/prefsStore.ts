import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_LOCALE, type Locale } from '@/i18n';

export type PendingGuestAction =
  | { type: 'save'; recipeId: string; slug?: string }
  | { type: 'shopping_list'; slug: string }
  | { type: 'rate'; recipeId: string; stars: number; slug?: string }
  | { type: 'cook_photo'; recipeId: string; slug?: string }
  | { type: 'story_contribution'; recipeId: string; slug?: string }
  | { type: 'publish' }
  | { type: 'notifications' };

export type AppearancePref = 'claro' | 'escuro' | 'auto';

interface PrefsState {
  locale: Locale;
  hasSeenWelcome: boolean;
  keepAwakeWhileCooking: boolean;
  offlineSavedOnly: boolean;
  appearance: AppearancePref;
  notifPromptDismissedAt: number | null;
  pendingAction: PendingGuestAction | null;
  setLocale: (locale: Locale) => void;
  setHasSeenWelcome: (seen: boolean) => void;
  setKeepAwakeWhileCooking: (enabled: boolean) => void;
  setOfflineSavedOnly: (enabled: boolean) => void;
  setAppearance: (appearance: AppearancePref) => void;
  setNotifPromptDismissedAt: (ts: number | null) => void;
  setPendingAction: (action: PendingGuestAction | null) => void;
  consumePendingAction: () => PendingGuestAction | null;
}

export const usePrefsStore = create<PrefsState>()(
  persist(
    (set, get) => ({
      locale: DEFAULT_LOCALE,
      hasSeenWelcome: false,
      keepAwakeWhileCooking: true,
      offlineSavedOnly: true,
      appearance: 'claro',
      notifPromptDismissedAt: null,
      pendingAction: null,
      setLocale: (locale) => set({ locale }),
      setHasSeenWelcome: (hasSeenWelcome) => set({ hasSeenWelcome }),
      setKeepAwakeWhileCooking: (keepAwakeWhileCooking) => set({ keepAwakeWhileCooking }),
      setOfflineSavedOnly: (offlineSavedOnly) => set({ offlineSavedOnly }),
      setAppearance: (appearance) => set({ appearance }),
      setNotifPromptDismissedAt: (notifPromptDismissedAt) => set({ notifPromptDismissedAt }),
      setPendingAction: (pendingAction) => set({ pendingAction }),
      consumePendingAction: () => {
        const action = get().pendingAction;
        if (action) set({ pendingAction: null });
        return action;
      },
    }),
    {
      name: 'kitanda-prefs',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        locale: state.locale,
        hasSeenWelcome: state.hasSeenWelcome,
        keepAwakeWhileCooking: state.keepAwakeWhileCooking,
        offlineSavedOnly: state.offlineSavedOnly,
        appearance: state.appearance,
        notifPromptDismissedAt: state.notifPromptDismissedAt,
      }),
    },
  ),
);
