'use client';

import type BrazeType from '@braze/web-sdk';
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { Session } from 'next-auth';

declare global {
  interface Window {
    braze: typeof BrazeType | undefined;
  }
}

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
const BRAZE_API_KEY = process.env.NEXT_PUBLIC_BRAZE_API_KEY;
const BRAZE_SDK_ENDPOINT = process.env.NEXT_PUBLIC_BRAZE_SDK_ENDPOINT;
const APP_ENV = process.env.NEXT_PUBLIC_APP_ENV || 'dev';
const NODE_ENV = process.env.NODE_ENV;

/**
 * Updates the current Braze user with a custom UUID derived from the session data.
 *
 * @param {Session | null} session - The session object from `next-auth`, which includes
 * user details. If the session is valid and contains a custom UUID, this function updates
 * the Braze user context to match the session's UUID.
 */
export function changeBrazeUser(session: Session | null) {
  if (window.braze && session?.user['custom:uuid']) {
    window.braze.changeUser(session.user['custom:uuid']);
  }
}

/**
 * Initializes the Braze SDK in a client-side environment by dynamically importing
 * and setting up the SDK only when running in a browser context.
 *
 * @param {Session | null} session - The session object from `next-auth` containing
 * user details. If provided, the Braze SDK will update the user's context with the
 * session's custom UUID and set user attributes accordingly.
 *
 * Environment Variables:
 * - `BRAZE_API_KEY`: API key used to initialize the Braze SDK.
 * - `BRAZE_SDK_ENDPOINT`: Endpoint URL for Braze SDK connections.
 * - `APP_ENV`: Defines the application environment, defaults to 'dev'.
 * - `NODE_ENV`: Node.js environment variable that enables logging if set to 'development'.
 *
 * This function performs the following:
 * - Checks for browser context and whether the Braze SDK is already initialized.
 * - If not initialized, dynamically imports the Braze SDK and sets it up with
 *   the specified API key and endpoint.
 * - Enables logging if the environment is set to 'development' or if the application
 *   environment (`APP_ENV`) is set to 'dev'.
 * - Updates the Braze user context with the session's custom UUID.
 * - Opens a Braze session to begin tracking user activities.
 */
export async function initializeBraze(session: Session | null) {
  if (typeof window !== 'undefined' && BRAZE_API_KEY && BRAZE_SDK_ENDPOINT) {
    const initialized = window.braze?.isInitialized();
    if (initialized) {
      changeBrazeUser(session);
    } else {
      window.braze = await import('@braze/web-sdk');
      window.braze.initialize(BRAZE_API_KEY, {
        baseUrl: BRAZE_SDK_ENDPOINT,
        enableLogging: NODE_ENV === 'development' || APP_ENV === 'dev'
      });
      changeBrazeUser(session);
      window.braze.openSession();
    }
  }
}

/**
 * A React component that initializes the Braze SDK on the client side.
 *
 * This component utilizes the `useSession` hook from `next-auth` to get
 * the current session data and initializes the Braze SDK when the session
 * data is available or changes.
 *
 * Effects:
 * - Triggers the `initializeBraze` function inside a `useEffect` hook whenever
 *   the session data changes.
 *
 * Rendering:
 * - This component does not render any visible UI; it exists purely to execute
 *   the Braze initialization logic on the client side.
 *
 * @returns {null} - This component renders nothing.
 */
export function InitializeBraze() {
  const { data: session } = useSession();

  useEffect(() => {
    void initializeBraze(session);
  }, [session]);

  return null;
}
