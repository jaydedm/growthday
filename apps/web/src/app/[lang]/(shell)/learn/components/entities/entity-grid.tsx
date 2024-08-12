'use client';

import { useListEntities } from '@/api/entities/list';
import { ListEntitiesFilterInput } from '@/api/entities/query-options';
import { EmptyState, EmptyStateProps } from '@/components/empty-state';
import { InfiniteLoader } from '@/components/infinite-loader';
import { Loading } from '@/components/loading';
import Stack from '@mui/material/Stack';
import Grid, { Grid2Props } from '@mui/material/Unstable_Grid2';
import { EntityCard } from './entity-card';

export type EntityGridProps = {
  variables: ListEntitiesFilterInput;
  EmptyStateProps: EmptyStateProps;
  GridProps?: Grid2Props;
};

export function EntityGrid({
  variables,
  EmptyStateProps,
  GridProps
}: EntityGridProps) {
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useListEntities(variables);

  if (!isLoading && !data?.length) {
    return <EmptyState {...EmptyStateProps} />;
  }

  return (
    <Stack spacing={2} direction="column">
      <Grid container spacing={2}>
        {data?.map((entity) => (
          <Grid key={entity.slugId} xs={12} sm={6} md={4} lg={3} {...GridProps}>
            <EntityCard entity={entity} />
          </Grid>
        ))}
      </Grid>
      <InfiniteLoader
        py={8}
        hasMore={hasNextPage}
        loadMore={fetchNextPage}
        isLoading={isLoading || isFetchingNextPage}
      >
        <Loading />
      </InfiniteLoader>
    </Stack>
  );
}
