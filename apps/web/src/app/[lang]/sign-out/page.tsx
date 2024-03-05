'use client';

import { useRouter } from 'next/navigation';
import { signOut, fetchAuthSession } from 'aws-amplify/auth';
import { useEffect } from 'react';

export default function SignOut() {
  const router = useRouter();

  const onMount = async () => {
    const authSession = await fetchAuthSession();
    if (authSession.tokens) {
      await signOut();
    }
    router.push('/');
  }

  useEffect(() => {
    onMount();
  }, []);

  return <></>;
}
