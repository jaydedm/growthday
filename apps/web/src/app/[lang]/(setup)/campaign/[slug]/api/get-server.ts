import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { getCampaignQuery } from './query-options';

export async function getCampaign(id: string) {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  queryClient.prefetchQuery(getCampaignQuery(graphqlClient, id));
}
