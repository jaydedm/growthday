import 'server-only';
import outputs from '@/__generated__/amplify_outputs.json';
import { auth } from '@/auth';
import { getCredentialsAndIdentityId } from '@/libs/amplify/get-credentials-and-identity-id';
import type { Schema } from '@/schema';
import { decodeJWT } from '@aws-amplify/core';
import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';
import { cache } from 'react';

export async function getServerGraphqlClient() {
  const session = await auth();
  const accessToken = session?.accessToken;

  return generateClient<Schema>({
    authMode: accessToken ? 'identityPool' : 'apiKey',
    authToken: accessToken
  });
}

export function configureAmplifyServer() {
  Amplify.configure(outputs, {
    ssr: true,
    Auth: {
      tokenProvider: {
        async getTokens() {
          const session = await auth();
          if (!session) return null;
          return {
            idToken: decodeJWT(session.idToken),
            accessToken: decodeJWT(session.accessToken)
          };
        }
      },
      credentialsProvider: {
        getCredentialsAndIdentityId: cache(getCredentialsAndIdentityId),
        clearCredentialsAndIdentityId() {}
      }
    }
  });
}
