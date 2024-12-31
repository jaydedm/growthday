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
        'stripeCustomerId' | 'buyerFirstName' | 'buyerLastName'
      >
    ) {
      const { data, errors } =
        await graphqlClient.mutations.createGiftSubscriptions({
          ...input,
          buyerFirstName: user?.given_name,
          buyerLastName: user?.family_name
        });

      if (errors?.length) {
        throw errors;
      }

      return data;
    }
  });
}
