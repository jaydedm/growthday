import { useGraphqlClient } from '@/libs/amplify/client';
import { setBrazeUserAttributesFromSession } from '@/libs/braze/set-user-attributes';
import type { Schema } from '@/schema';
import { User } from '@/types';
import { useLingui } from '@lingui/react';
import { useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export type CompleteProfileInput = Schema['completeProfile']['args'];

export function useCompleteProfile() {
  const { i18n } = useLingui();
  const graphqlClient = useGraphqlClient();
  const { update: updateSession, data: existingSession } = useSession();

  return useMutation({
    mutationFn: async (input: CompleteProfileInput) => {
      const { data, errors } =
        await graphqlClient.mutations.completeProfile(input);

      if (errors?.length || !data) {
        throw new Error(i18n.t('auth-errors.profile-complete-error'));
      }
      return data;
    },
    async onSuccess(data) {
      if (data) {
        const existingUser = existingSession?.user;
        if (existingUser) {
          setBrazeUserAttributesFromSession(
            data as Partial<User>,
            existingUser
          );
        }
        await updateSession({
          ...data,
          'custom:profile_completed': 'true'
        });
      }
    }
  });
}
