'use client';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { createQueryKey } from '@/utils/create-query-key';
import { useInfiniteQuery } from '@tanstack/react-query';
// import {
//   ListEntities,
//   ListEntitiesQueryVariables,
// } from '../graphql/queries/list-entities.generated';
import { BackLink } from '@/components/back-link';
import { Loading } from '@/components/loading';
import compact from 'lodash-es/compact';
import { InfiniteLoader } from '@/components/infinite-loader';
import { PageLayout } from '@/components/layouts/page-layout';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ReactNode } from 'react';
import { MediaCard } from './media-card';
import Grid from '@mui/material/Unstable_Grid2';
import { Entity } from '@/__generated__/API';

export type MediaListProps = {
  defaultView?: 'list' | 'grid';
  title: ReactNode;
  variables: any; // Partial<ListEntitiesQueryVariables>;
  emptyState?: {
    title: ReactNode;
    subtitle: ReactNode;
  };
};

export function MediaLayout({
  title,
  emptyState,
  defaultView,
  variables,
}: MediaListProps) {
  const view = defaultView ?? 'grid';

  // const queryKey = createQueryKey(ListEntities, variables);
  const queryKey = ['ListEntities', variables];

  const gqlClient = useGraphqlClient();

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useInfiniteQuery({
      queryKey,
      queryFn: async ({ pageParam }: { pageParam?: string | null }): Promise<any> => {
        try {
          const { data: entityData, nextToken } = await gqlClient.models.Entity.list({
            ...variables,
            nextToken: pageParam
          });
          return { data: entityData, nextToken };
        } catch (e) {
          console.log('Error during list entities query: ', e);
        }
      },
      initialPageParam: undefined,
      getNextPageParam: (lastPage) => {
        return lastPage?.nextToken;
      },
      select: (infiniteData: any) => {
        const transformedData = infiniteData.pages
          // map all items array
          .map((page: { data: Entity[], nextToken: string}) => page?.data ?? [])
          // flat it to depth 1 to get only array of objects
          .flat(1);
        return transformedData;
      },
    });

  const direction = view === 'grid' ? 'column' : 'row';

  if (!isLoading && !data?.length) {
    if (emptyState) {
      return (
        <PageLayout>
          <Stack spacing={2} direction="column">
            <Typography
              gutterBottom
              fontWeight={500}
              variant="h5"
              component="h1"
            >
              {title}
            </Typography>
            <Card>
              <CardContent>
                <Typography gutterBottom variant="h5" fontWeight={600}>
                  {emptyState.title}
                </Typography>
                <Typography>{emptyState.subtitle}</Typography>
              </CardContent>
            </Card>
          </Stack>
        </PageLayout>
      );
    }
    return null;
  }

  return (
    <PageLayout>
      <Stack spacing={2} direction="column">
        <BackLink href="/learn" />
        <Typography gutterBottom fontWeight={500} variant="h5" component="h1">
          {title}
        </Typography>
        <Grid container spacing={2}>
          {(data || []).map((entity: Entity) => {
            return (
              <Grid
                key={entity.slugId}
                xs={12}
                {...(view === 'grid' && {
                  sm: 6,
                  md: 4,
                  lg: 3,
                })}
              >
                <MediaCard compact entity={entity} direction={direction} />
              </Grid>
            );
          })}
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
    </PageLayout>
  );
}
