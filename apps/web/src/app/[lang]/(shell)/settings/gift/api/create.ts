import { useGraphqlClient } from '@/libs/amplify/client';
import { Schema } from '@/schema';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useMutation } from '@tanstack/react-query';

export function useCreateGiftSubscriptions() {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();

  return useMutation({
    async mutationFn(
      input: Omit<
        Schema['createGiftSubscriptions']['args'],
        | 'paymentMethodId'
        | 'stripeCustomerId'
        | 'buyerFirstName'
        | 'buyerLastName'
      >
    ) {
      const { data, errors } =
        await graphqlClient.mutations.createGiftSubscriptions({
          ...input,
          buyerFirstName: user?.given_name,
          buyerLastName: user?.family_name,
          paymentMethodId: user?.['custom:stripe_payment_id'],
          stripeCustomerId: user?.['custom:stripe_customer_id']
        });

      if (errors?.length) {
        throw errors;
      }

      return data;
    }
  });
}
