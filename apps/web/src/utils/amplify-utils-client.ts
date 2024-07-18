'use client';

import outputs from '@/__generated__/amplify_outputs.json';
import { getCredentialsAndIdentityId } from '@/libs/amplify/get-credentials-and-identity-id';
import type { Schema } from '@/schema';
import { authStore } from '@/stores/auth-store';
import { decodeJWT, LibraryOptions } from '@aws-amplify/core';
import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';
import memoize from 'lodash-es/memoize';
import { useSession } from 'next-auth/react';

const makeGraphqlClient = memoize(function (accessToken?: string) {
  return generateClient<Schema>({
    authMode: accessToken ? 'identityPool' : 'apiKey',
    authToken: accessToken
  });
});

export function useGraphqlClient() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;
  return makeGraphqlClient(accessToken);
}

export function configureAmplifyClient() {
  Amplify.configure(outputs, libraryOptionsClient);
}

export const libraryOptionsClient: LibraryOptions = {
  ssr: true,
  Auth: {
    tokenProvider: {
      async getTokens() {
        const session = authStore.get.session();
        if (!session) return null;
        return {
          idToken: decodeJWT(session.idToken),
          accessToken: decodeJWT(session.accessToken)
        };
      }
    },
    credentialsProvider: {
      async getCredentialsAndIdentityId(input) {
        const existingCredentials = authStore.get.credentials();
        if (existingCredentials) {
          return existingCredentials;
        }

        const credentials = await getCredentialsAndIdentityId(input);
        authStore.set.credentials(credentials || null);
        return credentials;
      },
      clearCredentialsAndIdentityId() {}
    }
  }
};
