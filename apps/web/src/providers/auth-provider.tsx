import { authStore } from '@/stores/auth-store';
import dayjs from 'dayjs';
import jsCookie from 'js-cookie';
import { Session } from 'next-auth';
import { SessionProvider, useSession } from 'next-auth/react';
import { ReactNode, useEffect, useRef } from 'react';

function AuthProviderListener() {
  const requestInFlight = useRef(false);
  const { status, data: session, update } = useSession();

  const expiry = session?.expires;
  const error = session?.error;

  useEffect(() => {
    if (error === 'RefreshAccessTokenError') {
      jsCookie.set('redirect-url', window.location.pathname, {
        path: '/'
      });
      void authStore.set.signOut();
    }
  }, [error]);

  useEffect(() => {
    if (expiry && !requestInFlight.current) {
      const diff = dayjs(expiry).diff(dayjs(), 'milliseconds');

      // We'll refresh the token 5 minutes before the expiry
      const refreshInterval = diff - 5 * 60 * 1000; // in milliseconds

      const timeout = setTimeout(async () => {
        requestInFlight.current = true;
        await update();
        requestInFlight.current = false;
      }, refreshInterval);

      return () => clearTimeout(timeout);
    }
  }, [expiry, update]);

  useEffect(() => {
    switch (status) {
      case 'authenticated':
        if (session) {
          const updateIdentity = session.user.id !== authStore.get.userId();
          authStore.set.session(session);
          if (updateIdentity) {
            console.log(
              'analytics::identify user.id:',
              session.user.id,
              ' email: ',
              session.user.email
            );
            analytics.identify(session.user.id, { email: session.user.email });
          }
        }
        break;
      case 'unauthenticated':
        authStore.set.reset();
        break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return null;
}

export type AuthProviderProps = {
  session: Session | null;
  children?: ReactNode;
};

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
