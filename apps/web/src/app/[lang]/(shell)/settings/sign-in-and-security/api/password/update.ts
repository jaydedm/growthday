import { useMutation } from '@tanstack/react-query';
import { updatePassword, UpdatePasswordInput } from '@aws-amplify/auth';
import { useSession } from 'next-auth/react';
import { cognitoClient } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/user-attributes/client';
import {
  ChangePasswordCommand,
  UpdateUserAttributesCommand,
} from '@aws-sdk/client-cognito-identity-provider';

/**
 * Custom hook for updating user's password.
 * @returns A mutation result object from React Query's useMutation hook.
 */
export function useUpdatePassword() {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;

  return useMutation({
    mutationFn(input: UpdatePasswordInput) {
      return cognitoClient.send(
        new ChangePasswordCommand({
          PreviousPassword: input.oldPassword,
          ProposedPassword: input.newPassword,
          AccessToken: accessToken,
        })
      );
    },
  });
}
