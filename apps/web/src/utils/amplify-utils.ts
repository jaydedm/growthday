import { createServerRunner } from '@aws-amplify/adapter-nextjs';
import { generateServerClientUsingCookies } from '@aws-amplify/adapter-nextjs/api';
import { AmplifyServer } from '@aws-amplify/core/internals/adapter-core';
import { cookies } from 'next/headers';
import config from '../amplifyconfiguration.json';

export const cookiesClient = generateServerClientUsingCookies({
  config: config,
  cookies,
});

export const { runWithAmplifyServerContext } = createServerRunner({
  config: config,
});

export function runWithAmplify<T = any>(
  callback: (contextSpec: AmplifyServer.ContextSpec) => Promise<T>
) {
  return runWithAmplifyServerContext({
    nextServerContext: { cookies },
    operation: async (contextSpec) => callback(contextSpec),
  });
}
