'use client';

import { SearchEntitiesFilterInput } from '@/api/entities/query-options';
import { useSearchEntities } from '@/api/entities/search';
import { BackLink } from '@/components/back-link';
import { Loading } from '@/components/loading';
import { InfiniteLoader } from '@/components/infinite-loader';
import { PageLayout } from '@/components/layouts/page-layout';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ReactNode } from 'react';
import { MediaCard } from './media-card';
import Grid from '@mui/material/Unstable_Grid2';
import { SearchEntityItem } from '@/api/entities/types';

export type MediaListProps = {
  defaultView?: 'list' | 'grid';
  title: ReactNode;
  variables: SearchEntitiesFilterInput;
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
    useSearchEntities(variables);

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
          {data?.map((entity: SearchEntityItem) => {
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
