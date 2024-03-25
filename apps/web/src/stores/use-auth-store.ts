'use client';

import { create } from 'zustand';
import { AuthUser } from 'aws-amplify/auth';

export type AuthStore = {
  isSignedIn: boolean;
  user: AuthUser | null;
  signIn: (user: AuthUser) => void;
  signOut: () => void;
};

export const useAuthStore = create<AuthStore>((set) => ({
  isSignedIn: false,
  user: null,
  signIn: (user: AuthUser | null) => set(() => ({ user: user, isSignedIn: true })),
  signOut: () => set(() => ({ user: null, isSignedIn: false }))
}));
