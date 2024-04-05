import 'server-only';
import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';

import { createServerRunner } from '@aws-amplify/adapter-nextjs';
import { generateServerClientUsingCookies } from '@aws-amplify/adapter-nextjs/api';
import { AmplifyServer } from '@aws-amplify/core/internals/adapter-core';
import { cookies } from 'next/headers';
import config from '../amplifyconfiguration.json';

export function graphqlServerClient() {
  return generateServerClientUsingCookies({
    config,
    cookies,
    authMode: getIsSignedInServer() ? 'userPool' : 'apiKey',
  });
}

export const { runWithAmplifyServerContext } = createServerRunner({
  config,
});

export function runWithAmplify<T = any>(
  callback: (contextSpec: AmplifyServer.ContextSpec) => Promise<T>
) {
  return runWithAmplifyServerContext({
    nextServerContext: { cookies },
    operation: async (contextSpec) => callback(contextSpec),
  });
}
