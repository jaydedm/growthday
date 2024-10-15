'use server';
import { SocialProof } from '@/__generated__/API';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getSocialProofQuery } from './query-options';
import { getServerQueryClient } from '@/libs/react-query/server';
import { V6Client } from '@aws-amplify/api-graphql';
import type { Schema } from '@/schema';

/**
 * Streams social proof data for a given parent ID.
 *
 * This function prefetches the social proof query for the specified parent ID,
 * populating the query client's cache with the result. It's designed to be used
 * on the server side to prepare data for client-side rendering.
 *
 * @param parentId - The ID of the parent entity for which to fetch social proof.
 * @param [externalGraphqlClient] - Optional external GraphQL client. If provided,
 * this client will be used instead of creating a new one. This allows for reuse
 * of the client across multiple queries, improving performance.
 *
 * @returns A Promise that resolves when the prefetch operation is initiated.
 * Note that this function does not wait for the prefetch to complete.
 */
export async function streamSocialProof(
  parentId: SocialProof['parentId'],
  externalGraphqlClient?: V6Client<Schema>
) {
  const queryClient = getServerQueryClient();
  const graphqlClient =
    externalGraphqlClient || (await getServerGraphqlClient());

  // Do not wait for prefetch to resolve
  queryClient.prefetchQuery(getSocialProofQuery(parentId, graphqlClient));
}
