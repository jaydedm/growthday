'use client';

import { getPaymentMethodError } from '@/api/payments/payment-method-error';
import { useAuthStore } from '@/stores/auth-store-provider';
import { snackbarStore } from '@/stores/snackbar-store';
import { throwGraphqlError } from '@/utils/throw-graphql-error';
import { useLingui } from '@lingui/react';
import { useSession } from 'next-auth/react';
import { getPaymentMethodQueryKey } from './query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useUpdatePaymentMethod() {
  const authStore = useAuthStore();
  const { i18n } = useLingui();
  const { update: updateSession } = useSession();
  const queryClient = useQueryClient();
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId() ?? '';
  return useMutation({
    mutationFn: async (input: Schema['updatePaymentMethod']['args']) => {
      const { errors, data } =
        await graphqlClient.mutations.updatePaymentMethod(input);

      throwGraphqlError(errors);

      return data;
    },
    onError: (error) => {
      const message = getPaymentMethodError({
        error,
        i18n,
        defaultMessage: i18n.t('error.something-went-wrong')
      });
      snackbarStore.set.create('error', message);
    },
    onSuccess: async (data) => {
      if (data) {
        queryClient.setQueryData(
          getPaymentMethodQueryKey(owner, data.id),
          data
        );
        await updateSession({
          'custom:stripe_payment_id': data.id
        });
      }
    }
  });
}
