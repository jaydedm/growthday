'use client';

import { useRouter } from 'next/navigation';
import { signOut as amplifySignOut, fetchAuthSession } from 'aws-amplify/auth';
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/use-auth-store';

export default function SignOut() {
  const router = useRouter();
  const { signOut } = useAuthStore();

  useEffect(() => {
    const initialize = async () => {
      const authSession = await fetchAuthSession();
      if (authSession.tokens) {
        await amplifySignOut();
        signOut();
      }
      analytics.track('Sign Out');
      analytics.reset(true);
      router.push('/');
    };
    initialize();
  }, [router]);

  return null;
}
