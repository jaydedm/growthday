'use client';

import { Loading } from '@/components/loading';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import jsCookie from 'js-cookie';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import '@aws-amplify/auth/enable-oauth-listener';

export default function SignInCallbackPage() {
  const router = useRouter();
  const isSignedIn = authStore.useTracked.isSignedIn();

  useEffect(() => {
    if (isSignedIn) {
      router.replace(jsCookie.get('redirect-url') || '/');
    }
  }, [isSignedIn, router]);

  return (
    <Box minHeight={400} position="relative">
      <Loading
        fill
        message={<Trans id="sign-in.callback.message">Signing in...</Trans>}
      />
    </Box>
  );
}
