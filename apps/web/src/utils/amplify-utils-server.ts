import 'server-only';
import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';

import { createServerRunner } from '@aws-amplify/adapter-nextjs';
import { generateServerClientUsingCookies } from '@aws-amplify/adapter-nextjs/api';
import { AmplifyServer } from '@aws-amplify/core/internals/adapter-core';
import { cookies } from 'next/headers';
import outputs from '@/__generated__/amplify_outputs.json';
import type { Schema } from '@/schema';

export function getServerGraphqlClient() {
  return generateServerClientUsingCookies<Schema>({
    config: outputs,
    cookies,
    authMode: getIsSignedInServer() ? 'userPool' : 'apiKey',
  });
}

export const { runWithAmplifyServerContext } = createServerRunner({
  config: outputs,
});

export function runWithAmplify<T = any>(
  callback: (contextSpec: AmplifyServer.ContextSpec) => Promise<T>
) {
  return runWithAmplifyServerContext({
    nextServerContext: { cookies },
    operation: async (contextSpec) => callback(contextSpec),
  });
}
