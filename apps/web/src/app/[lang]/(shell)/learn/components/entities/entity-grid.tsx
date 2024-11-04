'use client';

import { EntityType } from '@/__generated__/API';
import {
  browseEntitiesInfiniteQueryFn,
  BrowseEntitiesOptions,
  getBrowseEntitiesInfiniteQueryKey
} from '@/api/entities/browse-entities';
import { SearchEntityItem } from '@/api/entities/types';
import { EmptyState, EmptyStateProps } from '@/components/empty-state';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import { useGraphqlClient } from '@/libs/amplify/client';
import Stack from '@mui/material/Stack';
import Grid, { Grid2Props } from '@mui/material/Unstable_Grid2';
import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { EntityCard, EntityCardProps } from './entity-card';
import { LiveEventCard } from '../live-events/live-event-card';
import { ReactNode } from 'react';

export type EntityGridProps = {
  entityType: EntityType;
  options: BrowseEntitiesOptions;
  EmptyStateProps: EmptyStateProps;
  GridProps?: Grid2Props;
  entityCardProps?: Pick<
    EntityCardProps,
    'imageSelectionOrder' | 'aspectRatio' | 'trackingProps'
  >;
};

export function EntityGrid({
  entityType,
  options,
  EmptyStateProps,
  GridProps,
  entityCardProps
}: EntityGridProps) {
  const graphqlClient = useGraphqlClient();

  const { data, error, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useSuspenseInfiniteQuery({
      initialPageParam: 0,
      queryKey: getBrowseEntitiesInfiniteQueryKey(entityType, options),
      queryFn: browseEntitiesInfiniteQueryFn(
        graphqlClient,
        entityType,
        options
      ),
      getNextPageParam: (lastPage) => {
        return lastPage.pageParam;
      }
    });

  const entities = data?.pages?.flatMap((page) => page.data?.hits) || [];

  if (error) {
    return (
      <Stack spacing={2} direction="column">
        <EmptyState {...EmptyStateProps} />
      </Stack>
    );
  }

  if (!isFetchingNextPage && entities.length === 0) {
    return (
      <Stack spacing={2} direction="column">
        <EmptyState {...EmptyStateProps} />
      </Stack>
    );
  }

  return (
    <Stack spacing={2} direction="column">
      <Grid container spacing={2}>
        {entities.map((entity) => (
          <Grid
            key={entity?._source?.id}
            xs={12}
            md={4}
            lg={3}
            {...GridProps}
          >
            {entityType === EntityType.EVENT ? (
              <LiveEventCard
                entity={entity?._source as SearchEntityItem}
                {...entityCardProps}
              />
            ) : (
              <EntityCard
                entity={entity?._source as SearchEntityItem}
                {...entityCardProps}
              />
            )}
          </Grid>
        ))}
      </Grid>
      <InfiniteLoader
        py={8}
        hasMore={hasNextPage}
        loadMore={fetchNextPage}
        isLoading={isFetchingNextPage}
      >
        <Loading />
      </InfiniteLoader>
    </Stack>
  );
}
