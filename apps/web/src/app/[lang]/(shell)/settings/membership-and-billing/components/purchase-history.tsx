'use client';

import { listStripeTransactionsQuery } from '@/api/payments/list';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useQuery } from '@tanstack/react-query';
import { PurchaseHistoryTable } from './purchase-history-table';

export function PurchaseHistory() {
  const userId = authStore.useTracked.userId() ?? '';
  const graphqlClient = useGraphqlClient();

  const { data = [], isLoading } = useQuery(
    listStripeTransactionsQuery(graphqlClient, userId)
  );

  return <PurchaseHistoryTable items={data} isLoading={isLoading} />;
}
