import { User } from '@/types';
import { signIn } from 'next-auth/react';
import { createStore } from 'zustand-x';

export type AuthStore = {
  userState: User | null;
};

/**
 * Defines `authStore` for managing authentication state across the application.
 * This store incorporates AWS Amplify's authentication functionalities to handle user
 * authentication states, loading indicators, and synchronization of these states across
 * browser tabs using Zustand and `zustand-sync-tabs`. It's designed to be isomorphic,
 * facilitating seamless integration in both server-side and client-side environments.
 *
 * State:
 * - `userState`: Stores the authenticated user information or `null` if no user is signed in.
 *
 * Selectors:
 * - `user()`: Retrieves the current user state.
 * - `userId()`: Retrieves the current user id.
 * - `isSignedIn()`: Determines if a user is currently signed in.
 *
 * Actions:
 * - `signIn`: Authenticates a user with username and password.
 * - `setupClientHubListener`: Sets up a listener for AWS Amplify Auth Hub events to update the store based on authentication events.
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
 * Avoid:
 * - Accessing user state directly through `authStore.useTracked.userState()` or `authStore.get.userState()` as these practices can lead to inconsistencies between server-rendered and client-rendered UIs.
 */
export const authStore = createStore('auth')<AuthStore>({
  userState: null,
})
  .extendSelectors((state, get) => ({
    user() {
      return get.userState();
    },
    userId() {
      return get.userState()?.sub;
    },
    isSignedIn() {
      return !!get.userState();
    },
  }))
  .extendActions((set) => ({
    async signIn(input: { email: string; password: string }) {
      const response = await signIn('credentials', {
        ...input,
        redirect: false,
      });

      if (response?.error) {
        throw new Error('login failed');
      }
    },
  }));
