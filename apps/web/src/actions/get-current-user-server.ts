'use server';

import { auth } from '@/auth';
import { Session } from 'next-auth';

/**
 * Retrieves the current user's information from the server-side session.
 *
 * This function attempts to get the user information from either a provided
 * external session or by authenticating the current request. It's designed
 * to be used in server-side operations where user information is needed.
 *
 * @param [externalSession] - Optional external session object. If provided,
 * this session will be used instead of authenticating a new one. This allows
 * for reuse of session data across multiple function calls, avoiding redundant
 * authentication operations and improving performance.
 *
 * @returns A Promise that resolves to the user object from the session,
 * or undefined if no user is authenticated or if the session doesn't
 * contain user information.
 */
export async function getCurrentUserServer(externalSession?: Session | null) {
  const session = externalSession || (await auth());
  return session?.user;
}
