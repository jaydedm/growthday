'use server';
import { runWithAmplify } from '@/utils/amplify-utils-server';
import { fetchAuthSession } from 'aws-amplify/auth/server';

export async function fetchAuthSessionServer() {
  try {
    return await runWithAmplify(fetchAuthSession);
  } catch (error: any) {
    console.log('[fetchAuthSessionServer error]', error.message);
    return {};
  }
}
