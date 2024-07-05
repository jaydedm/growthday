import 'server-only';
import { auth } from '@/auth';
import type { Schema } from '@/schema';
import { generateClient } from 'aws-amplify/data';

export async function getServerGraphqlClient() {
  const session = await auth();
  const accessToken = session?.accessToken;

  return generateClient<Schema>({
    authMode: accessToken ? 'identityPool' : 'apiKey',
    authToken: accessToken,
  });
}
