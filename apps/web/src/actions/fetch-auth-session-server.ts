'use server';
import { runWithAmplify } from '@/utils/amplify-utils';
import { fetchAuthSession } from 'aws-amplify/auth/server';

export async function fetchAuthSessionServer() {
  return runWithAmplify(fetchAuthSession);
}
