import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';

export async function getReferralProfile() {
  const queryClient = getServerQueryClient();
  const graphqlClient = await getServerGraphqlClient();
  return await queryClient.fetchQuery({
    queryKey: ['referral-profile'],
    queryFn: async () => {
      const { data } = await graphqlClient.queries.getReferralProfile();
      return data;
    }
  });
}
