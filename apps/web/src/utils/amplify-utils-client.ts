'use client';

import { authStore } from '@/stores/auth-store';
import { generateClient } from '@aws-amplify/api';
import { useMemo } from 'react';

export function useGraphqlClient() {
  const isSignedIn = authStore.useTracked.isSignedIn();
  return useMemo(
    () =>
      generateClient({
        authMode: isSignedIn ? 'userPool' : 'apiKey',
      }),
    [isSignedIn]
  );
}
