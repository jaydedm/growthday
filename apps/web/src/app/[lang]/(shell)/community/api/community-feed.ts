import { GraphqlClient } from '@/libs/amplify/types';
import type { Schema } from '@/schema';
import { QueryKey } from '@tanstack/react-query';

export type GetCommunityFeedArgs = Pick<
  Schema['getCommunityFeed']['args'],
  'feedType' | 'limit'
>;

export function getCommunityFeedInfiniteQueryKey(
  options: GetCommunityFeedArgs = {
    feedType: 'LATEST',
    limit: 12
  }
): QueryKey {
  return ['getCommunityFeed', options];
}

export function getCommunityFeedInfiniteQueryFn(
  graphqlClient: GraphqlClient,
  options: GetCommunityFeedArgs
) {
  return async ({ pageParam = '' }) => {
    const { data, errors } = await graphqlClient.queries.getCommunityFeed({
      feedType: options.feedType ?? 'LATEST',
      limit: options.limit ?? 12,
      nextToken: pageParam
    });

    if (errors && errors.length) {
      const errorMsg = `Error calling getCommunityFeed: ${errors.map((e) => e.message).join(', ')}`;
      console.error(errorMsg);
      throw new Error(errorMsg);
    }

    return {
      items: data?.items || [],
      interactionId: data?.interactionId || '',
      pageParam: data?.nextToken
    };
  };
}
