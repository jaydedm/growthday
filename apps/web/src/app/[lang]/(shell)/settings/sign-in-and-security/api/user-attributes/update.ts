import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FetchUserAttributesOutput,
  updateUserAttributes,
  UpdateUserAttributesInput,
} from '@aws-amplify/auth';
import { authStore } from '@/stores/auth-store';
import { getUserAttributesQueryKey } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/user-attributes/read';
import { User } from '@/types';

/**
 * Custom hook for updating user attributes.
 * @returns A mutation result object from React Query's useMutation hook.
 */
export function useUpdateUserAttributes() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn(input: UpdateUserAttributesInput) {
      return updateUserAttributes(input);
    },

    // Email needs to be confirmed and should be skipped in the user attribute update
    async onSuccess(_, { userAttributes: { email: __, ...attributes } }) {
      // Update user throughout the app to reflect changes like timezone in realtime
      const user = authStore.get.user();
      if (user) {
        // Type mismatch due to email_verified and phone_verified being typed as string on amplify SDK
        authStore.set.userState({ ...user, ...attributes } as User);
      }

      queryClient.setQueryData<FetchUserAttributesOutput | undefined>(
        getUserAttributesQueryKey,
        (old) => {
          return { ...(old ?? {}), ...attributes };
        }
      );
    },
  });
}
