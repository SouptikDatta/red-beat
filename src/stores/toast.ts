import { create } from 'zustand';

export interface Toast {
  id: number;
  message: string;
  icon?: 'check' | 'heart' | 'link' | 'info';
}

interface ToastState {
  toasts: Toast[];
  show: (message: string, icon?: Toast['icon']) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToasts = create<ToastState>()((set, get) => ({
  toasts: [],
  show: (message, icon = 'check') => {
    const id = nextId++;
    set({ toasts: [...get().toasts.slice(-2), { id, message, icon }] });
    window.setTimeout(() => get().dismiss(id), 2800);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));

export const toast = (message: string, icon?: Toast['icon']) =>
  useToasts.getState().show(message, icon);
