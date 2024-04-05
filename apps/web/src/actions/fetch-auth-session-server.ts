'use server';
import { runWithAmplify } from '@/utils/amplify-utils-server';
import { fetchAuthSession } from 'aws-amplify/auth/server';

export async function fetchAuthSessionServer() {
  return runWithAmplify(fetchAuthSession);
}
