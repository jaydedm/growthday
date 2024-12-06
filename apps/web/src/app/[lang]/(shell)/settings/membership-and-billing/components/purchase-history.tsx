'use client';

import { useListStripeTransactions } from '@/api/payments/client';
import { PurchaseHistoryTable } from './purchase-history-table';

export function PurchaseHistory() {
  const {
    data = [],
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage
  } = useListStripeTransactions();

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
