'use client';

import { Loading } from '@/components/loading';
import { useBrazeSdk } from '@/libs/braze/use-braze-sdk';
import { useAuthStore } from '@/stores/auth-store-provider';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import { useEffect } from 'react';

export default function SignOut() {
  const authStore = useAuthStore();
  const { data: braze, isLoading } = useBrazeSdk();

  useEffect(() => {
    if (isLoading) return;

    void authStore.set.signOut();
    braze?.wipeData();
    braze?.destroy();
  }, [authStore.set, braze, isLoading]);

  return (
    <Box minHeight={400} position="relative">
      <Loading
        fill
        message={<Trans id="signOut.message">Signing out...</Trans>}
      />
    </Box>
  );
}
