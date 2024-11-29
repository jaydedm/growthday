'use client';

import { listStripeTransactionsQuery } from '@/api/payments/list';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useInfiniteQuery, useSuspenseQuery } from '@tanstack/react-query';
import { PurchaseHistoryTable } from './purchase-history-table';

export function PurchaseHistory() {
  const graphqlClient = useGraphqlClient();
  const user = authStore.useTracked.user();
  const stripeCustomerId = user?.['custom:stripe_customer_id'];

  const {
    data = [],
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage
  } = useInfiniteQuery(
    listStripeTransactionsQuery(graphqlClient, user?.id ?? '', stripeCustomerId)
  );

  return (
    <PurchaseHistoryTable
      items={data}
      isLoading={isLoading}
      isFetchingNextPage={isFetchingNextPage}
      fetchNextPage={fetchNextPage}
      hasNextPage={hasNextPage}
    />
  );
}
