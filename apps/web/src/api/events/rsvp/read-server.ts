'use server';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { getEventRsvpQuery } from './query-options';
import { EntityItem } from '@/api/entities/types';
import { authStore } from '@/stores/auth-store';
import { V6Client } from '@aws-amplify/api-graphql';
import type { Schema } from '@/schema';
import { EventRSVP } from '@/__generated__/API';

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
 * @param slugId - The slug ID of the event for which to fetch RSVP data.
 *
 * @param [externalGraphqlClient] - Optional external GraphQL client. If provided,
 * this client will be used instead of creating a new one. This allows for reuse
 * of the client across multiple queries, improving performance.
 *
 * @returns A Promise that resolves when the prefetch operation is initiated.
 * Note that this function does not wait for the prefetch to complete.
 */
export async function streamEventRsvp(
  parentId: EventRSVP['parentId'],
  externalGraphqlClient?: V6Client<Schema>
) {
  const queryClient = getServerQueryClient();
  const graphql = externalGraphqlClient || (await getServerGraphqlClient());
  const owner = authStore.get.userId();
  queryClient.prefetchQuery(getEventRsvpQuery(parentId, owner, graphql));
}
