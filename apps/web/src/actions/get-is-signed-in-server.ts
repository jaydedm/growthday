import 'server-only';
import { headers } from 'next/headers';

export function getIsSignedInServer() {
  const authenticated = headers().get('x-authenticated') ?? '';
  return /true/.test(authenticated);
}
