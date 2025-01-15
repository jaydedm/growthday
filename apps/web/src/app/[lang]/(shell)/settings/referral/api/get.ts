import {
  getReferralEarningsSummaryQuery,
  getReferralProfileQuery
} from '@/api/referrals/get-referrals';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useQuery } from '@tanstack/react-query';

export function useGetReferralProfile() {
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId() ?? '';
  const graphqlClient = useGraphqlClient();
  return useQuery(getReferralProfileQuery(graphqlClient, owner));
}

export function useGetReferralEarningsSummary() {
  const authStore = useAuthStore();
  const owner = authStore.useTracked.userId() ?? '';
  const graphqlClient = useGraphqlClient();
  return useQuery(getReferralEarningsSummaryQuery(graphqlClient, owner));
}
