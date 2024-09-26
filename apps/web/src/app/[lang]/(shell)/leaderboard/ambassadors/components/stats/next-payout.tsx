'use client';

import { getReferralEarningsSummaryQuery } from '@/api/referrals/get-referrals';
import { useFormatCurrency } from '@/hooks/use-format-currency';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useSuspenseQuery } from '@tanstack/react-query';

export function NextPayout() {
  const formatCurrency = useFormatCurrency();
  const owner = authStore.useTracked.userId() ?? '';
  const graphqlClient = useGraphqlClient();
  const { data } = useSuspenseQuery(
    getReferralEarningsSummaryQuery(graphqlClient, owner)
  );
  return formatCurrency(data?.currentMonthEarnings ?? 0);
}
