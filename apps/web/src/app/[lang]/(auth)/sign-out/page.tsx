'use client';

import { Loading } from '@/components/loading';
import { useBrazeSdk } from '@/libs/braze/use-braze-sdk';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import { useEffect } from 'react';

export default function SignOut() {
  const { data: braze, isLoading } = useBrazeSdk();

  useEffect(() => {
    if (isLoading) return;

    void authStore.set.signOut();
    braze?.wipeData();
    braze?.destroy();
  }, [braze, isLoading]);

  return (
    <Box minHeight={400} position="relative">
      <Loading
        fill
        message={<Trans id="signOut.message">Signing out...</Trans>}
      />
    </Box>
  );
}
