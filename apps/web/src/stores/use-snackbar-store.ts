'use client';

import { ReactNode } from 'react';
import { create } from 'zustand';

export type SnackbarSeverity = 'error' | 'info' | 'success' | 'warning';

export type SnackbarStore = {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  severity: SnackbarSeverity;
  message: ReactNode;
  setMessage: (val: ReactNode) => void;
  reset: () => void;
  create: (severity: SnackbarSeverity, message: ReactNode) => void;
};

export const useSnackbarStore = create<SnackbarStore>((set) => ({
  isOpen: false,
  setIsOpen: (val: boolean) => set(() => ({ isOpen: val })),
  severity: 'info' as SnackbarSeverity,
  message: '',
  setMessage: (val: ReactNode) => set(() => ({ message: val })),
  reset: () => set(() => ({ isOpen: false, message: '', severity: 'info' })),
  create: (severity: SnackbarSeverity, message: ReactNode) =>
    set(() => ({ isOpen: true, message, severity })),
}));
