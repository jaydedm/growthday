'use client';

import { useGraphqlClient } from '@/libs/amplify/client';
import {
  useSuspenseInfiniteQuery,
  useSuspenseQuery
} from '@tanstack/react-query';
import {
  getGiftSubscriptionOfferingsQuery,
  listGiftRecipientsQuery
} from './query-options';
import { authStore } from '@/stores/auth-store';

export function useStreamGiftSubscriptionOfferings() {
  const graphqlClient = useGraphqlClient();

  return useSuspenseQuery(getGiftSubscriptionOfferingsQuery(graphqlClient));
}

export function useStreamListGiftRecipients() {
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId();

  return useSuspenseInfiniteQuery(
    listGiftRecipientsQuery(graphqlClient, owner)
  );
}
