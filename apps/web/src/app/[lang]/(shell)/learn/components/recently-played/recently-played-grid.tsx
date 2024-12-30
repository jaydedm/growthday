'use client';

import { listRecentlyPlayed } from '../../api/recently-played/list-recently-played';
import { RecentlyPlayedCard } from './recently-played-card';
import { EmptyState } from '@/components/empty-state';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { Trans } from '@lingui/macro';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

export function RecentlyPlayedGrid() {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const userId = authStore.useTracked.userId() ?? '';

  const { data, error, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useSuspenseInfiniteQuery(listRecentlyPlayed(graphqlClient, userId, 50));

  if (error || (!isFetchingNextPage && data?.length === 0)) {
    return (
      <Stack spacing={2} direction="column">
        <EmptyState
          title={
            <Trans id="continueLearning.emptyStateTitle">Nothing here!</Trans>
          }
        />
      </Stack>
    );
  }

  return (
    <Stack spacing={2} direction="column">
      <Grid container spacing={2}>
        {data?.map((item, index) => (
          <Grid
            key={`${item.id}-${item.entityId}-${item.entityType}-${index}`}
            xs={12}
            md={4}
            lg={3}
          >
            <RecentlyPlayedCard item={item} index={index} />
          </Grid>
        ))}
      </Grid>
      <InfiniteLoader
        hasMore={hasNextPage}
        loadMore={fetchNextPage}
        isLoading={isFetchingNextPage}
      >
        <Loading />
      </InfiniteLoader>
    </Stack>
  );
}
