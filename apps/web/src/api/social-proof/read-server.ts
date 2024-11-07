'use server';
import { SocialProof } from '@/__generated__/API';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getSocialProofQuery } from './query-options';
import { getServerQueryClient } from '@/libs/react-query/server';

/**
 * Streams social proof data for a given parent ID.
 *
 * This function prefetches the social proof query for the specified parent ID,
 * populating the query client's cache with the result. It's designed to be used
 * on the server side to prepare data for client-side rendering.
 *
 * @param parentId - The ID of the parent entity for which to fetch social proof.
 *
 * @returns A Promise that resolves when the prefetch operation is initiated.
 * Note that this function does not wait for the prefetch to complete.
 */
export async function streamSocialProof(parentId: SocialProof['parentId']) {
  const queryClient = getServerQueryClient();
  const graphqlClient = await getServerGraphqlClient();

  // Do not wait for prefetch to resolve
  queryClient.prefetchQuery(getSocialProofQuery(parentId, graphqlClient));
}
