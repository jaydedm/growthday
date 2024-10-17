import { authStore } from '@/stores/auth-store';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useQuery } from '@tanstack/react-query';

export const GetReferralQueryKey = ['referral-profile'];
export const GetReferralEarningsSummaryQueryKey = [
  ...GetReferralQueryKey,
  'earnings'
];

export function useGetReferralProfile() {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const graphqlClient = useGraphqlClient();
  return useQuery({
    queryKey: GetReferralQueryKey,
    queryFn: async () => {
      const { data } = await graphqlClient.queries.getReferralProfile();
      return data;
    },
    enabled: isSignedIn
  });
}

export function useGetReferralEarningsSummary() {
  const isSignedIn = authStore.useTracked.isSignedIn();
  const graphqlClient = useGraphqlClient();
  return useQuery({
    queryKey: GetReferralEarningsSummaryQueryKey,
    queryFn: async () => {
      const { data } = await graphqlClient.queries.getReferralEarningsSummary(
        {}
      );
      return data;
    },
    enabled: isSignedIn
  });
}
