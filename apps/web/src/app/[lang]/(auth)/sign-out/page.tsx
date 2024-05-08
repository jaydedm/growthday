'use client';

import { Loading } from '@/components/loading';
import { signOut } from '@aws-amplify/auth';
import { DataStore } from '@aws-amplify/datastore';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import jsCookie from 'js-cookie';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function SignOut() {
  const router = useRouter();

  useEffect(() => {
    const initialize = async () => {
      try {
        await signOut();
        analytics.track('Sign Out');
        await DataStore.clear();
      } catch (e) {}
      router.replace(jsCookie.get('redirect-url') || '/');
    };
    void initialize();
  }, [router]);

  return (
    <Box minHeight={400} position="relative">
      <Loading
        fill
        message={<Trans id="signOut.message">Signing out...</Trans>}
      />
    </Box>
  );
}
