/**
 * @file Defines the authentication store and related functionality for the application.
 */

import { trackSignup } from '@/libs/firstpromoter';
import { journalStore } from '@/stores/journal-store';
import { playerStore } from '@/stores/player-store';
import { CredentialsAndIdentityId } from '@aws-amplify/core';
import { signUp } from 'aws-amplify/auth';
import jsCookie from 'js-cookie';
import { Session } from 'next-auth';
import { signIn, signOut, getSession } from 'next-auth/react';
import { createStore } from 'zustand-x';

/**
 * Represents the structure of the authentication store.
 */
export type AuthStore = {
  /** The current user session or null if not authenticated. */
  session: Session | null;
  /** AWS Amplify credentials and identity ID. */
  credentials: CredentialsAndIdentityId | null;
};

export type SignInCredentialsInput = {
  username: string;
  password: string;
};

export type SignInTokensInput = {
  accessToken: string;
  refreshToken: string;
  idToken: string;
};

export type SignInInput = SignInCredentialsInput | SignInTokensInput;

export type SignUpInput = {
  username: string;
  password: string;
  locale: string;
  captcha: string;
  isRecaptchaEnabled: boolean;

  // Marketing input
  parent_id: string;
  element_id: string;
};

/**
 * Defines `authStore` for managing authentication state across the application.
 * This store incorporates AWS Amplify's authentication functionalities to handle user
 * authentication states and loading indicators. It's designed to be isomorphic,
 * facilitating seamless integration in both server-side and client-side environments.
 *
 * State:
 * - `session`: Stores the authenticated user's session information or `null` if no user is signed in.
 * - `credentials`: Stores the amplify credentials and identity id for internal use.
 *
 * Selectors:
 * - `session()`: Retrieves the current user session.
 * - `user()`: Retrieves the current user state.
 * - `userId()`: Retrieves the current user id.
 * - `isSignedIn()`: Determines if a user is currently signed in.
 *
 * Actions:
 * - `signIn`: Authenticates a user with username and password.
 * - `signOut`: Signs out the current user.
 * - `signUp`: Registers a new user.
 * - `reset`: Resets the authentication state.
 *
 * Usage Guidelines:
 * - Direct access to the store's state is discouraged to avoid state hydration issues on the first render, especially in SSR contexts.
 * - Prefer using extended selectors for accessing state to ensure that the hydrated state from the server is accurately reflected on the client during the initial render.
 *
 * Good Practices:
 * - `authStore.useTracked.isSignedIn()`, `authStore.useTracked.user()` are recommended for getting updated sign-in state and user information, minimizing unnecessary re-renders.
 * - For server-side usage, prefer `authStore.get.user()`, `authStore.get.isSignedIn()` to directly access the current user or loading state without subscribing to state changes. This approach is suitable for server-side rendering (SSR) scenarios where reactivity is not required.
 *
 * Potential Pitfalls:
 * - Using `authStore.use.user()` might lead to excessive re-renders due to state changes that are irrelevant to the consuming component.
 *
 */
export const authStore = createStore('auth')<AuthStore>({
  session: null,
  credentials: null
})
  .extendSelectors((_state, get) => ({
    /**
     * Retrieves the current user from the session.
     * @returns The current user or undefined if not signed in.
     */
    user() {
      return get.session()?.user;
    },

    /**
     * Determines if a user is currently signed in.
     * @returns `true` if a user is signed in, otherwise `false`.
     */
    isSignedIn() {
      return !!get.session();
    }
  }))
  .extendSelectors((_state, get) => ({
    /**
     * Retrieves the current user ID.
     * @returns The user ID or undefined if not signed in.
     */
    userId() {
      return get.user()?.sub;
    }
  }))
  .extendActions((set) => ({
    /**
     * Resets the authentication state.
     */
    reset() {
      set.session(null);
      set.credentials(null);
    },

    /**
     * Authenticates a user with the provided sign-in options.
     * @param input - The sign-in options.
     * @param skipRedirect - Skip redirection props.
     * @throws Will throw an error if login fails.
     */
    async signIn(input: SignInInput, skipRedirect?: boolean) {
      const response = await signIn('credentials', {
        ...input,
        redirect: false
      });
      if (response?.error) {
        throw new Error('login failed');
      }
      const session = await getSession();
      set.session(session);
      if (!skipRedirect) {
        const redirectUrl = jsCookie.get('redirect-url');
        if (redirectUrl) {
          jsCookie.remove('redirect-url');
        }
        window.location.search = '';
        window.location.pathname = redirectUrl || '/';
      }
      return session;
    }
  }))
  .extendActions((set) => ({
    /**
     * Signs out the current user.
     *
     * Steps:
     * 1. Calls the `signOut` function from `next-auth/react` and prevents redirect.
     * 2. Tracks the sign-out event using an analytics tool.
     * 3. Resets the analytics data.
     * 4. Resets the authentication state.
     * 5. Resets the state of `journalStore` and `playerStore`.
     * 6. Redirects the user to the sign-in page.
     */
    async signOut(skipRedirect?: boolean) {
      try {
        await signOut({ redirect: false });
        analytics.track('Sign Out');
        analytics.reset(true);
      } catch (e) {
        // Handle sign out error if necessary
      }

      set.reset();
      journalStore.set.reset();
      playerStore.set.reset();
      if (!skipRedirect) {
        window.location.search = '';
        window.location.pathname = '/sign-in';
      }
    },

    /**
     * Registers a new user with the provided sign-up input.
     *
     * Steps:
     * 1. Retrieves the redirect URL from the `redirect-url` cookie.
     * 2. Calls the `signUp` function from `aws-amplify/auth` with the provided input.
     * 3. Tracks the signup event using `trackSignup`.
     * 4. Checks if the next step in the signup process is `COMPLETE_AUTO_SIGN_IN`.
     * 5. If auto sign-in is complete, attempts to sign in the user with the provided input (omitting options).
     * 6. If sign-in is successful, sets the redirect URL to '/'.
     * 7. If sign-in fails, sets the redirect URL to '/sign-in'.
     * 8. Redirects the user to the determined redirect URL.
     * 9. If the signup step is not `COMPLETE_AUTO_SIGN_IN`, throws an error indicating signup failed.
     *
     * @param input - The sign-up input data.
     * @param skipRedirect - Skip redirection after signing up
     * @throws Will throw an error if signup fails.
     */
    async signUp(input: SignUpInput, skipRedirect?: boolean) {
      const zoneinfo = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const signUpOutput = await signUp({
        username: input.username,
        password: input.password,
        options: {
          autoSignIn: true,
          userAttributes: {
            email: input.username,
            zoneinfo,
            locale: input.locale
          },
          validationData: {
            captcha: input.captcha
          },
          clientMetadata: {
            ...(!input.isRecaptchaEnabled ? { bypassCaptcha: 'true' } : {})
          }
        }
      });

      trackSignup(input.username, {
        parent_id: input.parent_id,
        element_id: input.element_id
      });

      let redirectUrl = jsCookie.get('redirect-url');
      if (redirectUrl) {
        jsCookie.remove('redirect-url');
      }

      if (signUpOutput.nextStep.signUpStep === 'COMPLETE_AUTO_SIGN_IN') {
        try {
          await set.signIn(
            { username: input.username, password: input.password },
            true
          );
          redirectUrl = '/';
        } catch {
          redirectUrl = '/sign-in';
        }
        if (!skipRedirect) {
          window.location.search = '';
          window.location.pathname = redirectUrl;
        }
      } else {
        throw new Error('signup failed');
      }
    }
  }));
