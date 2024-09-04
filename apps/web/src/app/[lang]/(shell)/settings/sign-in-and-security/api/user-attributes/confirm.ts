import { setBrazeUserAttributes } from '@/libs/braze/set-user-attributes';
import { useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { confirmUserAttribute } from '@aws-amplify/auth';

export type ConfirmUserEmailChangeInput = {
  // New email requested - used for updating email in the store
  newEmail: string;
  // Confirmation code
  code: string;
};

/**
 * Custom hook for confirming a user's email change.
 * @returns A mutation result object from React Query's useMutation hook.
 */
export function useConfirmUserEmailChange() {
  const { update: updateSession } = useSession();

  return useMutation({
    mutationFn(input: ConfirmUserEmailChangeInput) {
      return confirmUserAttribute({
        userAttributeKey: 'email',
        confirmationCode: input.code
      });
    },

    async onSuccess(_, { newEmail }) {
      setBrazeUserAttributes({ email: newEmail });
      await updateSession({ email: newEmail });
    }
  });
}
