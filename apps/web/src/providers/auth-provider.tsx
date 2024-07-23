import { authStore } from '@/stores/auth-store';
import dayjs from 'dayjs';
import { Session } from 'next-auth';
import { SessionProvider, useSession } from 'next-auth/react';
import {
  Dispatch,
  ReactNode,
  SetStateAction,
  useEffect,
  useState
} from 'react';

type AuthProviderListenerProps = {
  setInterval: Dispatch<SetStateAction<number>>;
};

function AuthProviderListener({ setInterval }: AuthProviderListenerProps) {
  const { status, data: session, update } = useSession();

  useEffect(() => {
    if (session) {
      // We'll refresh the token 5 minutes before the expiry
      const diff = dayjs(session.expires).diff(dayjs(), 'seconds') - 5000;
      setInterval(diff > 0 ? diff : 0);
    }
  }, [session, setInterval]);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return null;
}

export type AuthProviderProps = {
  session: Session | null;
  children?: ReactNode;
};

export function AuthProvider({ session, children }: AuthProviderProps) {
  const [interval, setInterval] = useState(0);
  return (
    <SessionProvider
      session={session}
      refetchOnWindowFocus={false}
      refetchWhenOffline={false}
      refetchInterval={interval}
    >
      <AuthProviderListener setInterval={setInterval} />
      {children}
    </SessionProvider>
  );
}
