import { CredentialsAndIdentityId } from '@aws-amplify/core';
import { Session } from 'next-auth';
import { signIn } from 'next-auth/react';
import { createStore } from 'zustand-x';

export type AuthStore = {
  session: Session | null;
  credentials: CredentialsAndIdentityId | null;
};

/**
 * Defines `authStore` for managing authentication state across the application.
 * This store incorporates AWS Amplify's authentication functionalities to handle user
 * authentication states, loading indicators, and synchronization of these states across
 * browser tabs using Zustand and `zustand-sync-tabs`. It's designed to be isomorphic,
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
  .extendSelectors((state, get) => ({
    user() {
      return get.session()?.user;
    },
    isSignedIn() {
      return !!get.session();
    }
  }))
  .extendSelectors((state, get) => ({
    userId() {
      return get.user()?.sub;
    }
  }))
  .extendActions((set) => ({
    reset() {
      set.session(null);
      set.credentials(null);
    },
    async signIn(input: { email: string; password: string }) {
      const response = await signIn('credentials', {
        ...input,
        redirect: false
      });

      if (response?.error) {
        throw new Error('login failed');
      }
    }
  }));
