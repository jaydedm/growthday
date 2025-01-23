import { useGraphqlClient } from '@/libs/amplify/client';
import { Schema } from '@/schema';
import { useAuthStore } from '@/stores/auth-store-provider';
import { throwGraphqlError } from '@/utils/throw-graphql-error';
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

      throwGraphqlError(errors);

      return data;
    }
  });
}
