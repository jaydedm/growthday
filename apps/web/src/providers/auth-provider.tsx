import { authStore } from '@/stores/auth-store';
import { Session } from 'next-auth';
import { SessionProvider, useSession } from 'next-auth/react';
import { ReactNode, useEffect } from 'react';

export type AuthProviderProps = {
  session: Session | null;
  children?: ReactNode;
};

function AuthProviderListener() {
  const { status, data } = useSession();
  const user = data?.user;

  useEffect(() => {
    if (status !== 'loading') {
      authStore.set.userState(user ?? null);
      if (user) {
        analytics.identify(user.id, { email: user.email });
      }
    }
  }, [user, status]);

  return null;
}

export function AuthProvider({ session, children }: AuthProviderProps) {
  return (
    <SessionProvider
      session={session}
      refetchOnWindowFocus={false}
      refetchWhenOffline={false}
    >
      <AuthProviderListener />
      {children}
    </SessionProvider>
  );
}
