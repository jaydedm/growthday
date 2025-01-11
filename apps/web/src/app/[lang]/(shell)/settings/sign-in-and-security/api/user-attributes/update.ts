'use client';

import { setBrazeUserAttributesFromSession } from '@/libs/braze/set-user-attributes';
import { analyticsIdentify } from '@/libs/rudderstack';
import { useMutation } from '@tanstack/react-query';
import {
  updateUserAttributes,
  UpdateUserAttributesInput
} from '@aws-amplify/auth';
import { User } from '@/types';
import { produce } from 'immer';
import { useSession } from 'next-auth/react';
import { useRouter } from '@/hooks/use-router';

/**
 * Custom hook for updating user attributes.
 * @returns A mutation result object from React Query's useMutation hook.
 */
export function useUpdateUserAttributes() {
  const { update: updateSession, data: existingSession } = useSession();
  const router = useRouter();

  return useMutation({
    mutationFn(input: UpdateUserAttributesInput) {
      return updateUserAttributes(input);
    },
    // Email needs to be confirmed and should be skipped in the user attribute update
    async onSuccess(_, { userAttributes: { address, ...attributes } }) {
      const updatedUser = produce(attributes as Partial<User>, (draft) => {
        if (address) {
          draft.address = { formatted: address };
        }
      });

      const existingUser = existingSession?.user;

      if (existingUser) {
        setBrazeUserAttributesFromSession(updatedUser, existingUser);
        analyticsIdentify({ ...existingUser, ...updatedUser });
      }

      await updateSession(updatedUser);
      router.refresh();
    }
  });
}
