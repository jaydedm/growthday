'use server';
import { runWithAmplify } from '@/utils/amplify-utils';
import { fetchUserAttributes } from 'aws-amplify/auth/server';

export async function fetchUserAttributesServer() {
  return runWithAmplify(fetchUserAttributes);
}
