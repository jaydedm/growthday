import { useGraphqlClient } from '@/libs/amplify/client';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { getCampaignQuery, getOfferingStackUpsellQuery } from './query-options';

export function useStreamingGetCampaign(id: string) {
  const graphqlClient = useGraphqlClient();

  return useSuspenseQuery(getCampaignQuery(graphqlClient, id));
}

export function useGetOfferingStackUpsell(campaignId: string) {
  const graphqlClient = useGraphqlClient();

  return useQuery(getOfferingStackUpsellQuery(graphqlClient, campaignId));
}

export function useStreamingGetOfferingStackUpsell(campaignId: string) {
  const graphqlClient = useGraphqlClient();

  return useSuspenseQuery(
    getOfferingStackUpsellQuery(graphqlClient, campaignId)
  );
}
