import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { Stack } from '@mui/material';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { Suspense } from 'react';
import {
  GetCommunityFeedArgs,
  getCommunityFeedInfiniteQueryFn,
  getCommunityFeedInfiniteQueryKey
} from '../api/community-feed';
import { CommunitySkeletonFeedList } from '../components/community-skeleton-feed-list';
import { CommunityFeedList } from '../components/feed-list';

export default async function FeedPage(
  props: PageProps & {
    params?: { lang?: string };
  }
) {
  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();
  const queryOptions: GetCommunityFeedArgs = {
    feedType: 'LATEST',
    limit: 10
  };

  queryClient.prefetchInfiniteQuery({
    queryKey: getCommunityFeedInfiniteQueryKey(queryOptions),
    queryFn: getCommunityFeedInfiniteQueryFn(graphqlClient, queryOptions),
    initialPageParam: ''
  });

  return (
    <Stack spacing={2} direction="column">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<CommunitySkeletonFeedList />}>
          <CommunityFeedList queryOptions={queryOptions} />
        </Suspense>
      </HydrationBoundary>
    </Stack>
  );
}
