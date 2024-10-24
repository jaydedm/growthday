import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { getEventRsvpQuery } from './query-options';
import type { Schema } from '@/schema';

type EventRSVP = Schema['EventRsvp']['type'];

export function useGetEventRsvp(parentId: EventRSVP['parentId']) {
  const owner = authStore.useTracked.userId();
  const graphql = useGraphqlClient();

  return useQuery(getEventRsvpQuery(parentId, owner, graphql));
}

export function useStreamEventRsvp(parentId: EventRSVP['parentId']) {
  const owner = authStore.useTracked.userId();
  const graphql = useGraphqlClient();

  return useSuspenseQuery(getEventRsvpQuery(parentId, owner, graphql));
}
