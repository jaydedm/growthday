'use client';

import { authStore } from '@/stores/auth-store';
import { generateClient } from 'aws-amplify/data';
import { useMemo } from 'react';
import type { Schema } from '@/schema';

export function useGraphqlClient() {
  const isSignedIn = authStore.useTracked.isSignedIn();
  return useMemo(
    () =>
      generateClient<Schema>({
        authMode: isSignedIn ? 'identityPool' : 'apiKey',
      }),
    [isSignedIn]
  );
}
