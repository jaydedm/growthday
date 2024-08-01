'use client';

import { Loading } from '@/components/loading';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import { useEffect } from 'react';

export default function SignOut() {
  useEffect(() => {
    void authStore.set.signOut();
  }, []);

  return (
    <Box minHeight={400} position="relative">
      <Loading
        fill
        message={<Trans id="signOut.message">Signing out...</Trans>}
      />
    </Box>
  );
}
