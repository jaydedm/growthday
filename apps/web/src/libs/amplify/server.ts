import 'server-only';
import outputs from '@/__generated__/amplify_outputs.json';
import { getSessionServer } from '@/actions/get-session-server';
import { getCredentialsAndIdentityId } from '@/libs/amplify/get-credentials-and-identity-id';
import type { Schema } from '@/schema';
import {
  CredentialsAndIdentityId,
  decodeJWT,
  GetCredentialsOptions
} from '@aws-amplify/core';
import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';
import { cache } from 'react';
import { ServerCache } from '@/utils/server-cache';

export const getServerGraphqlClient = cache(async () => {
  const session = await getSessionServer();
  const accessToken = session?.accessToken;

  return generateClient<Schema>({
    authMode: accessToken ? 'userPool' : 'apiKey',
    authToken: accessToken
  });
});

// This method caches the aws credentials for the user logged in for next 55 minutes
const getCachedCredentialsAndIdentityId = cache(
  async (
    options: GetCredentialsOptions
  ): Promise<CredentialsAndIdentityId | undefined> => {
    const email = options.tokens?.idToken?.payload?.email;
    const cacheKey = `credentials-identity-${email ? email : 'guest'}`;
    const cache = ServerCache.getInstance();
    return cache.get(
      cacheKey,
      async () => {
        console.log(
          `[Credentials] Generating Credentials for ${email ? `user: ${email}` : 'guest'}`
        );
        try {
          const credentials = await getCredentialsAndIdentityId(options);
          console.log(`[Credentials] Credentials generated successfully`);
          return credentials;
        } catch (e) {
          console.log(`[Credentials] Error generating credentials`);
          throw e;
        }
      },
      55 * 60
    );
  }
);

export const configureAmplifyServer = cache(() => {
  Amplify.configure(outputs, {
    ssr: true,
    Auth: {
      tokenProvider: {
        async getTokens() {
          const session = await getSessionServer();
          if (!session) return null;
          return {
            idToken: decodeJWT(session.idToken),
            accessToken: decodeJWT(session.accessToken)
          };
        }
      },
      credentialsProvider: {
        getCredentialsAndIdentityId: getCachedCredentialsAndIdentityId,
        clearCredentialsAndIdentityId() {}
      }
    }
  });
});
