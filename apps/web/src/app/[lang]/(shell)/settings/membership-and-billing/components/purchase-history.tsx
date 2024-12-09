'use client';

import { useListStripeTransactions } from '@/api/payments/client';
import { useIntersectionObserver } from 'usehooks-ts';
import { PurchaseHistoryTable } from './purchase-history-table';

export function PurchaseHistory() {
  const { ref, isIntersecting } = useIntersectionObserver({
    initialIsIntersecting: false,
    freezeOnceVisible: true
  });
  const {
    data = [],
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage
  } = useListStripeTransactions({ enabled: isIntersecting });

  return (
    <PurchaseHistoryTable
      tableContainerRef={ref as any}
      items={data}
      isLoading={isLoading}
      isFetchingNextPage={isFetchingNextPage}
      fetchNextPage={fetchNextPage}
      hasNextPage={hasNextPage}
    />
  );
}
