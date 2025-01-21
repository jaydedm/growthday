'use client';

import useStableCallback from '@/hooks/use-stable-callback';
// eslint-disable-next-line no-restricted-imports
import { useSession } from 'next-auth/react';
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
export const AuthStoreContext = createContext<AuthStoreApi | null>(null);

const authStoreRef = createRef<AuthStoreApi>();

export interface AuthStoreProviderProps {
  children: ReactNode;
  session: Session | null;
}

export function AuthStoreProvider({
  children,
  session
}: AuthStoreProviderProps) {
  const storeRef = useRef<AuthStoreApi>();
  const { update } = useSession();
  const updateSession = useStableCallback(update);

  // Initialize the ref if it hasn't been initialized yet
  if (!storeRef.current) {
    storeRef.current = createAuthStore(session, updateSession);
    // Using Object.assign to set the current property
    Object.assign(authStoreRef, { current: storeRef.current });
  }

  return (
    <AuthStoreContext.Provider value={storeRef.current}>
      {children}
    </AuthStoreContext.Provider>
  );
}

export function useAuthStore() {
  const authStoreContext = useContext(AuthStoreContext);

  if (!authStoreContext) {
    throw new Error(`useAuthStore must be used within AuthStoreProvider`);
  }

  // Using Object.assign to set the current property
  Object.assign(authStoreRef, { current: authStoreContext });

  return authStoreContext;
}

export { authStoreRef };
