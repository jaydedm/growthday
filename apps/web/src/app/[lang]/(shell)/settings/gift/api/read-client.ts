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
import { useAuthStore } from '@/stores/auth-store-provider';

export function useStreamGiftSubscriptionOfferings() {
  const graphqlClient = useGraphqlClient();

  return useSuspenseQuery(getGiftSubscriptionOfferingsQuery(graphqlClient));
}

export function useStreamListGiftRecipients() {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const owner = authStore.useTracked.userId();

  return useSuspenseInfiniteQuery(
    listGiftRecipientsQuery(graphqlClient, owner)
  );
}
