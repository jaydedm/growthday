'use client';

import { authStore } from '@/stores/auth-store';
import { generateClient } from 'aws-amplify/data';
import { useMemo } from 'react';
import type { Schema } from '@/schema';

export function getGraphqlClient() {
  const isSignedIn = authStore.get.isSignedIn();
  return generateClient<Schema>({
    authMode: isSignedIn ? 'userPool' : 'apiKey',
  });
}

export function useGraphqlClient() {
  const isSignedIn = authStore.useTracked.isSignedIn();
  return useMemo(
    () =>
      generateClient<Schema>({
        authMode: isSignedIn ? 'userPool' : 'apiKey',
      }),
    [isSignedIn]
  );
}
