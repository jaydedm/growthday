'use server';
import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { runWithAmplify } from '@/utils/amplify-utils';
import { AuthUser } from '@aws-amplify/auth';
import { getCurrentUser } from 'aws-amplify/auth/server';

export async function getCurrentUserServer() {
  let user: AuthUser | null = null;
  const authenticated = await getIsSignedInServer();
  if (authenticated) {
    user = await runWithAmplify(getCurrentUser);
  }
  return user;
}
