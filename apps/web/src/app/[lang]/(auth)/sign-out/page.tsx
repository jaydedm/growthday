'use client';

import { useRouter } from 'next/navigation';
import { signOut, fetchAuthSession } from 'aws-amplify/auth';
import { useEffect } from 'react';
import { useRudderStackAnalytics } from '@/hooks/use-rudder-analytics';

export default function SignOut() {
  const router = useRouter();
  const analytics = useRudderStackAnalytics();

  useEffect(() => {
    const initialize = async () => {
      const authSession = await fetchAuthSession();
      if (authSession.tokens) {
        await signOut();
      }
      analytics?.track('Sign Out');
      analytics?.reset(true);
      router.push('/');
    };
    if (analytics) {
      initialize();
    }
  }, [analytics]);

  return <></>;
}
