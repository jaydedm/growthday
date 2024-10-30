import underConstructionGif from '@/assets/images/under-construction.gif';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { PageProps } from '@/types';
import { Box, Stack } from '@mui/material';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import Image from 'next/image';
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
      <Box display="flex" justifyContent="center" width="100%">
        <Image src={underConstructionGif} alt="Under Construction" />
      </Box>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<CommunitySkeletonFeedList />}>
          <CommunityFeedList queryOptions={queryOptions} />
        </Suspense>
      </HydrationBoundary>
    </Stack>
  );
}
