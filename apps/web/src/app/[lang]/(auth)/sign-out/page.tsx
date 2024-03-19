'use client';

import { useRouter } from 'next/navigation';
import { signOut, fetchAuthSession } from 'aws-amplify/auth';
import { useEffect } from 'react';

export default function SignOut() {
  const router = useRouter();

  useEffect(() => {
    const initialize = async () => {
      const authSession = await fetchAuthSession();
      if (authSession.tokens) {
        await signOut();
      }
      analytics.track('Sign Out');
      analytics.reset(true);
      router.push('/');
    };
    initialize();
  }, [router]);

  return null;
}
