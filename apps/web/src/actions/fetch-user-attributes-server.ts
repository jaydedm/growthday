'use server';
import { runWithAmplify } from '@/utils/amplify-utils-server';
import { fetchUserAttributes } from 'aws-amplify/auth/server';

export async function fetchUserAttributesServer() {
  try {
    return await runWithAmplify(fetchUserAttributes);
  } catch (error: any) {
    console.log('[fetchUserAttributesServer error]', error.message);
    return null;
  }
}
