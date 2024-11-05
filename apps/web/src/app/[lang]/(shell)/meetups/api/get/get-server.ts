'use server';

import { getServerQueryClient } from '@/libs/react-query/server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { V6Client } from '@aws-amplify/api-graphql';
import type { Schema } from '@/schema';
import { getMeetupQuery, MeetupSelectedSet } from './query-options';

export async function getMeetup(
  slugId: MeetupSelectedSet['slugId'],
  externalGraphqlClient?: V6Client<Schema>
) {
  const graphqlClient =
    externalGraphqlClient || (await getServerGraphqlClient());

  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery(getMeetupQuery(slugId, graphqlClient));
}

export async function streamMeetup(
  slugId: MeetupSelectedSet['slugId'],
  externalGraphqlClient?: V6Client<Schema>
) {
  const graphqlClient =
    externalGraphqlClient || (await getServerGraphqlClient());

  const queryClient = getServerQueryClient();

  queryClient.prefetchQuery(getMeetupQuery(slugId, graphqlClient));
}
