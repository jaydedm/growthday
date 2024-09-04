import { useGraphqlClient } from '@/libs/amplify/client';
import { setBrazeUserAttributes } from '@/libs/braze/set-user-attributes';
import type { Schema } from '@/schema';
import { useLingui } from '@lingui/react';
import { useMutation } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

export type UpdateCognitoUserInput = Schema['updateCognitoUser']['args'];

export function useUpdateCognitoUser() {
  const { i18n } = useLingui();
  const graphqlClient = useGraphqlClient();
  const { update: updateSession, data: existingSession } = useSession();
  return useMutation({
    mutationFn: async (input: UpdateCognitoUserInput) => {
      const { data, errors } =
        await graphqlClient.mutations.updateCognitoUser(input);
      if (errors?.length || !data) {
        throw new Error(i18n.t('auth-errors.profile-complete-error'));
      }
      return data;
    },
    async onSuccess(_, input) {
      if (
        input.phoneNumber &&
        existingSession?.user?.phone_number !== input.phoneNumber
      ) {
        setBrazeUserAttributes({ phoneNumber: input.phoneNumber });
      }
      await updateSession({
        phone_number: input.phoneNumber,
        phone_number_verified: true
      });
    }
  });
}
