import {
  listStripeSubscriptionsQuery,
  listStripeTransactionsQuery
} from './list';
import { auth } from '@/auth';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { getPaymentMethodQuery } from './get';

export async function streamPaymentMethod() {
  const graphqlClient = await getServerGraphqlClient();
  const session = await auth();
  const queryClient = getServerQueryClient();
  const user = session?.user;
  const userId = user?.id ?? '';
  const paymentMethodId = user?.['custom:stripe_payment_id'];
  queryClient.prefetchQuery(
    getPaymentMethodQuery(graphqlClient, userId, paymentMethodId)
  );
}

export async function streamStripeSubscriptions() {
  const graphqlClient = await getServerGraphqlClient();
  const session = await auth();
  const queryClient = getServerQueryClient();
  const user = session?.user;
  const userId = user?.id ?? '';
  const stripeCustomerId = user?.['custom:stripe_customer_id'];
  queryClient.prefetchQuery(
    listStripeSubscriptionsQuery(graphqlClient, userId, stripeCustomerId)
  );
}

export async function streamStripeTransactions() {
  const graphqlClient = await getServerGraphqlClient();
  const session = await auth();
  const queryClient = getServerQueryClient();
  const user = session?.user;
  const userId = user?.id ?? '';
  const stripeCustomerId = user?.['custom:stripe_customer_id'];
  queryClient.prefetchInfiniteQuery(
    listStripeTransactionsQuery(graphqlClient, userId, stripeCustomerId)
  );
}
