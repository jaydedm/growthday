'use client';

import outputs from '@/__generated__/amplify_outputs.json';
import { getCredentialsAndIdentityId } from '@/libs/amplify/get-credentials-and-identity-id';
import type { Schema } from '@/schema';
import { authStoreRef, useAuthStore } from '@/stores/auth-store-provider';
import {
  CredentialsAndIdentityId,
  decodeJWT,
  LibraryOptions
} from '@aws-amplify/core';
import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';
import dayjs from 'dayjs';
import { useMemo } from 'react';

const makeGraphqlClient = function (accessToken?: string) {
  return generateClient<Schema>({
    authMode: accessToken ? 'userPool' : 'apiKey',
    authToken: accessToken
  });
};

export function useGraphqlClient() {
  const authStore = useAuthStore();
  const session = authStore.useTracked.session();
  const accessToken = session?.accessToken;
  return useMemo(() => makeGraphqlClient(accessToken), [accessToken]);
}

let cachedPromise: Promise<CredentialsAndIdentityId | undefined> | null = null;

const libraryOptionsClient: LibraryOptions = {
  ssr: true,
  Auth: {
    tokenProvider: {
      async getTokens() {
        const session = authStoreRef.current?.get.session();
        if (!session) return null;
        return {
          idToken: decodeJWT(session.idToken),
          accessToken: decodeJWT(session.accessToken)
        };
      }
    },
    credentialsProvider: {
      async getCredentialsAndIdentityId(input) {
        const existingCredentials = authStoreRef.current?.get.credentials();

        if (
          existingCredentials &&
          dayjs(existingCredentials.credentials.expiration).isAfter(dayjs())
        ) {
          return existingCredentials;
        }

        if (!cachedPromise) {
          cachedPromise = getCredentialsAndIdentityId(input);
        }

        const credentials = await cachedPromise;
        cachedPromise = null;
        if (authStoreRef.current) {
          authStoreRef.current.set.credentials(credentials || null);
        }
        return credentials;
      },
      clearCredentialsAndIdentityId() {}
    }
  }
};

export function configureAmplifyClient() {
  Amplify.configure(outputs, libraryOptionsClient);
}
