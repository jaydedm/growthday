'use client';

import { InfiniteLoader } from '@/components/infinite-loader';
import { PageLayout } from '@/components/layouts/page-layout';
import type { GraphQLOptionsV6 } from '@aws-amplify/api-graphql';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ReactNode } from 'react';
import { useGraphqlInfiniteQuery } from '@/utils/amplify-utils-client';
import { MediaCard } from './media-card';
import Grid from '@mui/material/Unstable_Grid2';
import { ListMediaData } from '../types';

export type MediaListProps = {
  defaultView?: 'list' | 'grid';
  initialData: ListMediaData;
  title: ReactNode;
  infiniteScrollOptions: GraphQLOptionsV6 & {
    dataKey: string;
  };
  emptyState?: {
    title: ReactNode;
    subtitle: ReactNode;
  };
};

export function MediaLayout({
  title,
  emptyState,
  defaultView,
  initialData,
  infiniteScrollOptions,
}: MediaListProps) {
  const view = defaultView ?? 'grid';

  const { data, loadMore, hasMore, isLoading, isValidating } =
    useGraphqlInfiniteQuery<ListMediaData>(infiniteScrollOptions, {
      initialData,
      dataKey: infiniteScrollOptions?.dataKey,
    });

  const direction = view === 'grid' ? 'column' : 'row';

  if (!data.length) {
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
            if (!media) {
              return null;
            }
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
          hasMore={hasMore}
          loadMore={loadMore}
          isLoading={isLoading || isValidating}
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
