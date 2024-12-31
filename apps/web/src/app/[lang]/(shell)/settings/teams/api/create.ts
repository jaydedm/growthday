import { processPaymentIntent } from '@/api/purchase/stripe/intent';
import { getTeamQueryKey } from './read/query-options';
import { useStripeSdk } from '@/libs/stripe/stripe-provider';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { PurchaseTeamMutationVariables } from '@/__generated__/API';
import type { Schema } from '@/schema';

export function usePurchaseTeam() {
  const authStore = useAuthStore();
  const { data: stripe } = useStripeSdk();
  const graphql = useGraphqlClient();
  const queryClient = useQueryClient();
  return useMutation({
    async mutationFn({
      paymentMethodId,
      ...input
    }: PurchaseTeamMutationVariables & { paymentMethodId: string }) {
      const { errors, data } = await graphql.mutations.purchaseTeam(input);

      if (errors?.length) {
        throw errors;
      }

      if (data?.requiresAction) {
        const user = authStore.get.user();

        if (!user) throw new Error('UNAUTHORIZED');
        if (!stripe) throw new Error('STRIPE_NOT_INITIALIZED');

        await processPaymentIntent(
          stripe,
          {
            id: data.stripeIntentId,
            type: data.stripeIntentType,
            clientSecret: data.stripeIntentClientSecret
          },
          paymentMethodId
        );

        // if payment intent succeeded, re-process purchase
        const result = await graphql.mutations.purchaseTeam({
          ...input,
          teamId: data.teamId,
          subscriptionId: data.subscriptionId,
          subscriptionItemId: data.subscriptionItemId,
          stripeIntentId: data.stripeIntentId,
          stripeIntentType: data.stripeIntentType
        });

        if (result.errors?.length) {
          throw result.errors;
        }

        return result.data;
      }

      return data;
    },
    async onSuccess(response) {
      await queryClient.invalidateQueries({ queryKey: getTeamQueryKey() });
    }
  });
}

export function useInviteTeamMembers() {
  const graphql = useGraphqlClient();
  return useMutation({
    async mutationFn(input: Schema['inviteTeamMembers']['args']) {
      const { errors, data } = await graphql.mutations.inviteTeamMembers(input);

      if (errors?.length) {
        throw errors;
      }

      return data;
    }
  });
}
