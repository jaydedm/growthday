'use client';

import { Loading } from '@/components/loading';
import { authStore } from '@/stores/auth-store';
import { signOut } from 'next-auth/react';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function SignOut() {
  const router = useRouter();

  useEffect(() => {
    const initialize = async () => {
      try {
        await signOut({ redirect: false });
        analytics.track('Sign Out');
        analytics.reset(true);
        authStore.set.reset();
      } catch (e) {}
      window.location.href = '/sign-in';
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
