import { useMutation } from '@tanstack/react-query';
import { cognitoClient } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/user-attributes/client';
import { VerifyUserAttributeCommand } from '@aws-sdk/client-cognito-identity-provider';
import { useSession } from 'next-auth/react';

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
  const { data: session, update: updateSession } = useSession();
  const accessToken = session?.accessToken;

  return useMutation({
    mutationFn(input: ConfirmUserEmailChangeInput) {
      return cognitoClient.send(
        new VerifyUserAttributeCommand({
          AttributeName: 'email',
          Code: input.code,
          AccessToken: accessToken,
        })
      );
    },

    async onSuccess(_, { newEmail }) {
      await updateSession({ email: newEmail });
    },
  });
}
