import { getCurrentUserServer } from '@/actions/get-current-user-server';
import {
  listStripeSubscriptionsQuery,
  listStripeExternalSubscriptionsQuery
} from './list';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { getPaymentMethodQuery } from './get';

export async function streamPaymentMethod() {
  const graphqlClient = await getServerGraphqlClient();
  const user = await getCurrentUserServer();
  const queryClient = getServerQueryClient();
  const userId = user?.id ?? '';
  queryClient.prefetchQuery(getPaymentMethodQuery(graphqlClient, userId));
}

export async function streamStripeSubscriptions() {
  const graphqlClient = await getServerGraphqlClient();
  const user = await getCurrentUserServer();
  const queryClient = getServerQueryClient();
  const userId = user?.id ?? '';
  queryClient.prefetchQuery(
    listStripeSubscriptionsQuery(graphqlClient, userId)
  );
}

export async function streamStripeExternalSubscriptions() {
  const graphqlClient = await getServerGraphqlClient();
  const user = await getCurrentUserServer();
  const queryClient = getServerQueryClient();
  const userId = user?.id ?? '';
  queryClient.prefetchQuery(
    listStripeExternalSubscriptionsQuery(graphqlClient, userId)
  );
}
