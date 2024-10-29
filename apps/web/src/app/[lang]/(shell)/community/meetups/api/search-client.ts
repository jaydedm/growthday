import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { useGraphqlClient } from '@/libs/amplify/client';
import {
  searchExploreMeetupsQuery,
  searchGoingMeetupsQuery,
  searchHostingMeetupsQuery
} from './query-options';
import { authStore } from '@/stores/auth-store';

export function useStreamExploreMeetups() {
  const graphqlClient = useGraphqlClient();

  return useSuspenseInfiniteQuery(searchExploreMeetupsQuery(graphqlClient));
}

export function useStreamHostingMeetups() {
  const graphqlClient = useGraphqlClient();

  return useSuspenseInfiniteQuery(searchHostingMeetupsQuery(graphqlClient));
}

export function useStreamGoingMeetups() {
  const graphqlClient = useGraphqlClient();
  const userId = authStore.useTracked.userId();

  return useSuspenseInfiniteQuery(
    searchGoingMeetupsQuery(userId ?? '', graphqlClient)
  );
}
