'use server';

// eslint-disable-next-line no-restricted-imports
import { auth } from '@/auth';
import { cache } from 'react';

/**
 * Retrieves the current user's session from the server-side session.
 *
 * @returns A Promise that resolves to the session or undefined if no user is
 * authenticated.
 */
export const getSessionServer = cache(() => auth());
