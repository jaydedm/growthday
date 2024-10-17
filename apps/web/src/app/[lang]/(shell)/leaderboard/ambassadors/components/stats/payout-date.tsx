'use client';

import { getReferralEarningsSummaryQuery } from '@/api/referrals/get-referrals';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useSuspenseQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

export function PayoutDate({ startDate }: { startDate: string }) {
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
