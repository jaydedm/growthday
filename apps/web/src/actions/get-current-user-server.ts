'use server';

import { cache } from 'react';
import { getSessionServer } from './get-session-server';

/**
 * Retrieves the current user's information from the server-side session.
 *
 * This function attempts to get the user information from either a provided
 * external session or by authenticating the current request. It's designed
 * to be used in server-side operations where user information is needed.
 *
 * @returns A Promise that resolves to the user object from the session,
 * or undefined if no user is authenticated or if the session doesn't
 * contain user information.
 */
export const getCurrentUserServer = cache(async () => {
  const session = await getSessionServer();
  return session?.user;
});
