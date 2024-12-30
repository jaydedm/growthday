import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { useGraphqlClient } from '@/libs/amplify/client';
import {
  searchExploreMeetupsQuery,
  searchGoingMeetupsQuery,
  searchHostingMeetupsQuery
} from './query-options';
import { useAuthStore } from '@/stores/auth-store-provider';

export function useStreamExploreMeetups() {
  const graphqlClient = useGraphqlClient();

  return useSuspenseInfiniteQuery(searchExploreMeetupsQuery(graphqlClient));
}

export function useStreamHostingMeetups() {
  const graphqlClient = useGraphqlClient();

  return useSuspenseInfiniteQuery(searchHostingMeetupsQuery(graphqlClient));
}

export function useStreamGoingMeetups() {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const userId = authStore.useTracked.userId();

  return useSuspenseInfiniteQuery(
    searchGoingMeetupsQuery(userId ?? '', graphqlClient)
  );
}
