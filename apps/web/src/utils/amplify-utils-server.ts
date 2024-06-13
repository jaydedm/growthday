import 'server-only';
import { getAuthTokenServer } from '@/actions/get-auth-token-server';
import { generateServerClientUsingCookies } from '@aws-amplify/adapter-nextjs/api';
import { cookies } from 'next/headers';
import outputs from '@/__generated__/amplify_outputs.json';
import type { Schema } from '@/schema';

export async function getServerGraphqlClient() {
  const authToken = (await getAuthTokenServer()) ?? '';
  return generateServerClientUsingCookies<Schema>({
    config: outputs,
    cookies,
    authMode: authToken ? 'userPool' : 'apiKey',
    authToken,
  });
}
