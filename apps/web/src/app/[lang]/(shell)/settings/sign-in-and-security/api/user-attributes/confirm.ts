import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  confirmUserAttribute,
  FetchUserAttributesOutput,
} from '@aws-amplify/auth';
import { authStore } from '@/stores/auth-store';
import { getUserAttributesQueryKey } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/user-attributes/read';

export type ConfirmUserEmailChangeInput = {
  // New email requested - used for updating email in the store
  newEmail: string;
  // Confirmation code
  code: string;
};

/**
 * Custom hook for confirming a user's email change. Updates email in data stores
 * @returns A mutation result object from React Query's useMutation hook.
 */
export function useConfirmUserEmailChange() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn(input: ConfirmUserEmailChangeInput) {
      return confirmUserAttribute({
        userAttributeKey: 'email',
        confirmationCode: input.code,
      });
    },

    async onSuccess(_, { newEmail }) {
      // Update user throughout the app
      const user = authStore.get.user();
      if (user) {
        authStore.set.userState({ ...user, email: newEmail });
      }

      queryClient.setQueryData<FetchUserAttributesOutput | undefined>(
        getUserAttributesQueryKey,
        (old) => {
          return { ...(old ?? {}), email: newEmail };
        }
      );
    },
  });
}
