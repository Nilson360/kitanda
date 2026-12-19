import { create } from 'zustand';

export type ToastVariant = 'info' | 'error' | 'success';

export interface ToastItem {
  id: number;
  message: string;
  variant: ToastVariant;
  actionLabel?: string;
  onAction?: () => void;
  durationMs: number;
}

interface ToastState {
  current: ToastItem | null;
  showToast: (toast: Omit<ToastItem, 'id' | 'durationMs'> & { durationMs?: number }) => void;
  dismissToast: () => void;
}

let nextId = 1;

export const useToastStore = create<ToastState>((set) => ({
  current: null,
  showToast: ({ message, variant = 'info', actionLabel, onAction, durationMs = 4000 }) =>
    set({
      current: {
        id: nextId++,
        message,
        variant,
        actionLabel,
        onAction,
        durationMs,
      },
    }),
  dismissToast: () => set({ current: null }),
}));
