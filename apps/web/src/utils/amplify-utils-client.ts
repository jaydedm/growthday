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
        // Should be user pool - not identity pool
        // GraphQL subscriptions do not work with current version of appsync client
        // And identity pool
        authMode: isSignedIn ? 'userPool' : 'apiKey',
      }),
    [isSignedIn]
  );
}
