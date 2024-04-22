'use server';

import { getIsSignedInServer } from '@/actions/get-is-signed-in-server';
import { runWithAmplify } from '@/utils/amplify-utils-server';
import { AuthUser } from '@aws-amplify/auth';
import { getCurrentUser } from 'aws-amplify/auth/server';

export async function getCurrentUserServer() {
  try {
    let user: AuthUser | null = null;
    const authenticated = getIsSignedInServer();
    if (authenticated) {
      user = await runWithAmplify(getCurrentUser);
    }
    return user;
  } catch (error: any) {
    console.log('[fetchUserAttributesServer error]', error.message);
    return null;
  }
}
