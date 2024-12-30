'use client';

import { createAuthStore } from './auth-store';
import { Session } from 'next-auth';
import {
  createContext,
  createRef,
  type ReactNode,
  useContext,
  useRef
} from 'react';

export type AuthStoreApi = ReturnType<typeof createAuthStore>;
export const AuthStoreContext = createContext<AuthStoreApi | undefined>(
  undefined
);

export interface AuthStoreProviderProps {
  children: ReactNode;
  session: Session | null;
}

export function AuthStoreProvider({
  children,
  session
}: AuthStoreProviderProps) {
  const storeRef = useRef<AuthStoreApi>();

  if (!storeRef.current) {
    storeRef.current = createAuthStore(session);
  }

  return (
    <AuthStoreContext.Provider value={storeRef.current}>
      {children}
    </AuthStoreContext.Provider>
  );
}

const authStoreRef = createRef<AuthStoreApi>();

export function useAuthStore() {
  const authStoreContext = useContext(AuthStoreContext);

  if (!authStoreContext) {
    throw new Error(`useAuthStore must be used within AuthStoreProvider`);
  }

  if (!authStoreRef.current) {
    (authStoreRef as any).current = authStoreContext;
  }

  return authStoreContext;
}

export { authStoreRef };
