'use server';

import { headers } from 'next/headers';

export async function getIsSignedInServer() {
  const authenticated = headers().get('x-authenticated') ?? '';
  return /true/.test(authenticated);
}
