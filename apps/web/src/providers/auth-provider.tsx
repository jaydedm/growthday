import { analyticsIdentify } from '@/libs/rudderstack';
import { RedirectProvider } from '@/providers/redirect-provider';
import { AuthStoreProvider, useAuthStore } from '@/stores/auth-store-provider';
import { setRedirectCookie } from '@/utils/redirect';
import dayjs from 'dayjs';
import { Session } from 'next-auth';
import { SessionProvider, useSession } from 'next-auth/react';
import { ReactNode, useEffect, useRef } from 'react';

function AuthProviderListener() {
  const requestInFlight = useRef(false);
  const { status, data: session, update } = useSession();
  const authStore = useAuthStore();

  const expiry = session?.expires;
  const error = session?.error;

  useEffect(() => {
    if (error === 'RefreshAccessTokenError') {
      setRedirectCookie();
      void authStore.set.signOut();
    }
  }, [authStore.set, error]);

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
          authStore.set.session(session);
          const user = session.user;
          if (user) {
            analyticsIdentify(user);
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
      <AuthStoreProvider session={session}>
        <AuthProviderListener />
        <RedirectProvider />
        {children}
      </AuthStoreProvider>
    </SessionProvider>
  );
}
