import { setBrazeUserAttributes } from '@/libs/braze/set-user-attributes';
import { useMutation } from '@tanstack/react-query';
import {
  updateUserAttributes,
  UpdateUserAttributesInput
} from '@aws-amplify/auth';
import { User } from '@/types';
import { useSession } from 'next-auth/react';

/**
 * Custom hook for updating user attributes.
 * @returns A mutation result object from React Query's useMutation hook.
 */
export function useUpdateUserAttributes() {
  const { update: updateSession, data: existingSession } = useSession();

  return useMutation({
    mutationFn(input: UpdateUserAttributesInput) {
      return updateUserAttributes(input);
    },
    // Email needs to be confirmed and should be skipped in the user attribute update
    async onSuccess(
      _,
      { userAttributes: { email: __, address, ...attributes } }
    ) {
      const updatedSession = { ...attributes } as Partial<User>;
      if (address) {
        updatedSession['address'] = { formatted: address };
      }

      if (
        attributes.phoneNumber &&
        existingSession?.user?.phone_number !== attributes.phoneNumber
      ) {
        setBrazeUserAttributes({ phoneNumber: attributes.phoneNumber });
      }

      await updateSession(updatedSession);
    }
  });
}
