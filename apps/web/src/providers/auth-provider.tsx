import { authStore } from '@/stores/auth-store';
import { Session } from 'next-auth';
import { SessionProvider, useSession } from 'next-auth/react';
import { ReactNode, useEffect } from 'react';

export type AuthProviderProps = {
  session: Session | null;
  children?: ReactNode;
};

function AuthProviderListener() {
  const { status, data: session } = useSession();

  useEffect(() => {
    switch (status) {
      case 'authenticated':
        if (session) {
          authStore.set.session(session);
          analytics.identify(session.user.id, { email: session.user.email });
        }
        break;
      case 'unauthenticated':
        authStore.set.reset();
        break;
    }
  }, [session, status]);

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
