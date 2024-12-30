'use server';
import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { getEventRsvpQuery } from './query-options';
import type { Schema } from '@/schema';

type EventRSVP = Schema['EventRsvp']['type'];

/**
 * Streams event RSVP data for a given event slug ID.
 *
 * This function prefetches the event RSVP query for the specified event,
 * populating the query client's cache with the result. It's designed to be used
 * on the server side to prepare data for client-side rendering.
 *
 * The function retrieves the current user's ID from the auth store and uses it
 * along with the provided slug ID to fetch the RSVP information.
 *
 * @param parentId - The parent ID of the event for which to fetch RSVP data.
 *
 * @returns A Promise that resolves when the prefetch operation is initiated.
 * Note that this function does not wait for the prefetch to complete.
 */
export async function streamEventRsvp(parentId: EventRSVP['parentId']) {
  const queryClient = getServerQueryClient();
  const graphql = await getServerGraphqlClient();
  const user = await getCurrentUserServer();
  queryClient.prefetchQuery(getEventRsvpQuery(parentId, user?.id, graphql));
}
