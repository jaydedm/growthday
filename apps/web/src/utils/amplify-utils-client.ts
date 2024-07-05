'use client';

import { generateClient } from 'aws-amplify/data';
import memoize from 'lodash-es/memoize';
import { useSession } from 'next-auth/react';
import type { Schema } from '@/schema';

const makeGraphqlClient = memoize(function (accessToken?: string) {
  return generateClient<Schema>({
    authMode: accessToken ? 'identityPool' : 'apiKey',
    authToken: accessToken,
  });
});

export function useGraphqlClient() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;
  return makeGraphqlClient(accessToken);
}
