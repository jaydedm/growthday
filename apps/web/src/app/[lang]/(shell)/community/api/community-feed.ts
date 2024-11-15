import { GraphqlClient } from '@/libs/amplify/types';
import type { Schema } from '@/schema';
import { InfiniteData, QueryKey } from '@tanstack/react-query';
import { compact, keyBy } from 'lodash-es';
import { CommunityFeedItem } from '../feed/components/feed-card';

export type GetCommunityFeedArgs = Pick<
  Schema['getCommunityFeed']['args'],
  'feedType' | 'limit'
>;

export function getCommunityFeedInfiniteQueryKey(
  options?: GetCommunityFeedArgs
): QueryKey {
  return compact(['getCommunityFeed', options]);
}
export type FlattenedCommunityFeedData = {
  itemsMap: Record<string, CommunityFeedItem>;
  itemIds: string[];
  interactionId: string;
  pageParam: string | null | undefined;
};

export function getCommunityFeedInfiniteQueryFn(
  graphqlClient: GraphqlClient,
  options: GetCommunityFeedArgs
) {
  return async ({ pageParam = '' }): Promise<FlattenedCommunityFeedData> => {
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

    const entries = data?.items ?? [];
    const itemsMap = keyBy(
      entries,
      (entry) => entry?.commentId
    ) as FlattenedCommunityFeedData['itemsMap'];

    return {
      itemsMap,
      itemIds: entries.map((e) => e?.commentId ?? ''),
      interactionId: data?.interactionId || '',
      pageParam: data?.nextToken
    };
  };
}

export function selectCommunityFeedInfiniteQueryData(
  data: InfiniteData<FlattenedCommunityFeedData>
) {
  return compact(
    data.pages.flatMap((page) =>
      page.itemIds.map((feedId) => page.itemsMap[feedId])
    )
  );
}
