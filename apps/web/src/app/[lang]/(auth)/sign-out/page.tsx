'use client';

import { useRouter } from 'next/navigation';
import { signOut, fetchAuthSession } from 'aws-amplify/auth';
import { useEffect } from 'react';

export default function SignOut() {
  const router = useRouter();
  const analytics = typeof window !== 'undefined' ? window.analytics : null;
  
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
