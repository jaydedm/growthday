'use server';

import { getServerQueryClient } from '@/libs/react-query/server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getMeetupPreviewQuery, getMeetupQuery, MeetupSelectedSet } from './query-options';

export async function getMeetup(slugId: MeetupSelectedSet['slugId']) {
  const graphqlClient = await getServerGraphqlClient();

  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery(getMeetupQuery(slugId, graphqlClient));
}

export async function getMeetupPreview(slugId: MeetupSelectedSet['slugId']) {
  const graphqlClient = await getServerGraphqlClient();

  const queryClient = getServerQueryClient();

  return queryClient.fetchQuery(getMeetupPreviewQuery(slugId, graphqlClient));
}

export async function streamMeetup(slugId: MeetupSelectedSet['slugId']) {
  const graphqlClient = await getServerGraphqlClient();

  const queryClient = getServerQueryClient();

  queryClient.prefetchQuery(getMeetupQuery(slugId, graphqlClient));
}
