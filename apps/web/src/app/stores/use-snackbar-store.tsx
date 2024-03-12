'use client';

import { create } from 'zustand';

export type SnackbarSeverity = 'error' | 'info' | 'success' | 'warning';

export type SnackbarStore = {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  severity: SnackbarSeverity;
  message: string;
  setMessage: (val: string) => void;
  reset: () => void;
  create: (severity: SnackbarSeverity, message: string) => void;
}

const useSnackbarStore = create<SnackbarStore>((set) => ({
  isOpen: false,
  setIsOpen: (val: boolean) => set(() => ({ isOpen: val })),
  severity: 'info' as SnackbarSeverity,
  message: '',
  setMessage: (val: string) => set(() => ({ message: val })),
  reset: () => set(() => ({ isOpen: false, message: '', severity: 'info' })),
  create: (severity: SnackbarSeverity, message: string) => set(() => ({ isOpen: true, message, severity })),
}));

export default useSnackbarStore;
