'use client';

import { getReferralEarningsSummaryQuery } from '@/api/referrals/get-referrals';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useSuspenseQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

export function PayoutDate({ startDate }: { startDate: string }) {
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId() ?? '';
  const graphqlClient = useGraphqlClient();
  const { data } = useSuspenseQuery(
    getReferralEarningsSummaryQuery(graphqlClient, owner, startDate)
  );
  return data?.nextPayDay ? (
    dayjs(data.nextPayDay).format('Do MMM')
  ) : (
    <>&nbsp;</>
  );
}
