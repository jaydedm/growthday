import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getReferralProfileQuery } from '@/api/referrals/get-referrals';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';

export async function getReferralProfile() {
  const queryClient = getServerQueryClient();
  const graphqlClient = await getServerGraphqlClient();
  const user = await getCurrentUserServer();
  queryClient.prefetchQuery(
    getReferralProfileQuery(graphqlClient, user?.id ?? '')
  );
}
