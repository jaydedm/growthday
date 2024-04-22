'use client';

import {
  ListEntities,
  ListEntitiesQueryVariables,
} from '../graphql/queries/list-entities.generated';
import { compact } from '@/utils/compact';
import { InfiniteLoader } from '@/components/infinite-loader';
import { PageLayout } from '@/components/layouts/page-layout';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ReactNode } from 'react';
import { useGraphqlInfiniteQuery } from '@/utils/react-query-client';
import { MediaCard } from './media-card';
import Grid from '@mui/material/Unstable_Grid2';

export type MediaListProps = {
  defaultView?: 'list' | 'grid';
  title: ReactNode;
  variables: Partial<ListEntitiesQueryVariables>;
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

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useGraphqlInfiniteQuery('entities', ListEntities, variables, {
      select: (infiniteData) => {
        // removes any null items
        return compact(
          infiniteData.pages
            // map all items array
            .map((page) => page?.entities?.items ?? [])
            // flat it to depth 1 to get only array of objects
            .flat(1)
        );
      },
    });

  const direction = view === 'grid' ? 'column' : 'row';

  if (!data?.length) {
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
        <Typography gutterBottom fontWeight={500} variant="h5" component="h1">
          {title}
        </Typography>
        <Grid container spacing={2}>
          {data.map((media) => {
            return (
              <Grid
                key={media.id}
                xs={12}
                {...(view === 'grid' && {
                  sm: 6,
                  md: 4,
                  lg: 3,
                })}
              >
                <MediaCard media={media} direction={direction} />
              </Grid>
            );
          })}
        </Grid>
        <InfiniteLoader
          hasMore={hasNextPage}
          loadMore={fetchNextPage}
          isLoading={isLoading || isFetchingNextPage}
        >
          <Grid container spacing={2}>
            {new Array(4).fill(0).map((_, index) => {
              return (
                <Grid
                  key={index}
                  xs={12}
                  {...(view === 'grid' && {
                    sm: 6,
                    md: 4,
                    lg: 3,
                  })}
                >
                  <MediaCard loading direction={direction} />
                </Grid>
              );
            })}
          </Grid>
        </InfiniteLoader>
      </Stack>
    </PageLayout>
  );
}
