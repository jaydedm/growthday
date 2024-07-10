import { useMutation } from '@tanstack/react-query';
import { UpdateUserAttributesInput } from '@aws-amplify/auth';
import { User } from '@/types';
import { cognitoClient } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/user-attributes/client';
import {
  AttributeType,
  UpdateUserAttributesCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import { useSession } from 'next-auth/react';

/**
 * Custom hook for updating user attributes.
 * @returns A mutation result object from React Query's useMutation hook.
 */
export function useUpdateUserAttributes() {
  const { data: session, update: updateSession } = useSession();
  const accessToken = session?.accessToken;

  return useMutation({
    mutationFn(input: UpdateUserAttributesInput) {
      const attributes: AttributeType[] = [];

      for (const key in input.userAttributes) {
        attributes.push({
          Name: key,
          Value: input.userAttributes[key],
        });
      }

      return cognitoClient.send(
        new UpdateUserAttributesCommand({
          UserAttributes: attributes,
          AccessToken: accessToken,
        })
      );
    },
    // Email needs to be confirmed and should be skipped in the user attribute update
    async onSuccess(
      _,
      { userAttributes: { email: __, address, ...attributes } }
    ) {
      const updatedSession = {
        ...attributes,
      } as Partial<User>;

      if (address) {
        updatedSession['address'] = { formatted: address };
      }
      await updateSession(updatedSession);
    },
  });
}
