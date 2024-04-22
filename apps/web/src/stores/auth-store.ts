import { confirmSignIn } from 'aws-amplify/auth';
import { StateCreator } from 'zustand';
import { createStore } from 'zustand-x';
import { syncTabs } from 'zustand-sync-tabs';
import { Hub } from 'aws-amplify/utils';
import { AuthUser, signIn } from '@aws-amplify/auth';
import { generateClient } from 'aws-amplify/api';
import { GetUserProfile } from './graphql/get-user-profile.generated';
import { CreateUserProfile } from './graphql/create-user-profile.generated';

const client = generateClient();

export type UserProfile = {
  id: string;
  displayName: string;
};

export type AuthStore = {
  userState: AuthUser | null;
  userProfile: UserProfile | null;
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
export const authStore = createStore('auth')<AuthStore>(
  {
    userState: null,
    userProfile: null,
  },
  {
    middlewares: [
      (config: StateCreator<AuthStore>) =>
        syncTabs(config, { name: 'auth-sync-channel' }),
    ],
  }
)
  .extendSelectors((state, get) => ({
    user() {
      return get.userState();
    },
    isSignedIn() {
      return !!get.userState();
    },
  }))
  .extendActions((set) => ({
    async signIn(input: { username: string; password: string }) {
      let result = await signIn({
        username: input.username,
        password: input.password,
        options: {
          authFlowType: 'USER_PASSWORD_AUTH',
        },
      });
      if (
        result.nextStep.signInStep ===
        'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED'
      ) {
        result = await confirmSignIn({ challengeResponse: input.password });
      }
      return result;
    },

    // setupClientHubListener() {
    //   Hub.listen('auth', async ({ payload }) => {
    //     switch (payload.event) {
    //       case 'signedIn':
    //         const user = payload.data as AuthUser;
    //         set.userState(user);
    //         analytics.identify(user.userId, {
    //           email: user.signInDetails?.loginId,
    //         });
    //         this.getUserProfileAndCreateIfNotExists(user);
    //         break;
    //       case 'signedOut':
    //         set.userState(null);
    //         analytics.reset(true);
    //         break;
    //     }
    //   });
    // },

    // We need to create user profiles because
    // comments rely on them to get author information
    // async getUserProfileAndCreateIfNotExists(user: AuthUser) {
    //   const { data } = await client.graphql({
    //     query: GetUserProfile,
    //     variables: { /*id: user.userId*/ },
    //   });

    //   const { userProfile } = data;

    //   try {
    //     if (userProfile) {
    //       set.userProfile({
    //         id: userProfile.id,
    //         displayName: userProfile.displayName,
    //       });
    //     } else {
    //       const {
    //         data: { userProfile },
    //       } = await client.graphql({
    //         query: CreateUserProfile,
    //         variables: {
    //           id: user.userId,
    //           displayName: user.signInDetails?.loginId as string,
    //         },
    //       });

    //       set.userProfile({
    //         id: userProfile.id,
    //         displayName: userProfile.displayName,
    //       });
    //     }
    //   } catch (e) {
    //     console.error(e);
    //   }
    // },
  }));
