'use client';

import { useListEntities } from '@/api/entities/list';
import { ListEntitiesFilterInput } from '@/api/entities/query-options';
import { BackLink } from '@/components/back-link';
import { Loading } from '@/components/loading';
import { InfiniteLoader } from '@/components/infinite-loader';
import { PageLayout } from '@/components/layouts/page-layout';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ComponentType, ReactNode } from 'react';
import { EntityCard, EntityCardProps } from '../cards/entity-card';
import Grid, { Grid2Props } from '@mui/material/Unstable_Grid2';
import { ListEntityItem } from '@/api/entities/types';

export type EntityGridLayoutProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  variables: ListEntitiesFilterInput;
  emptyState?: {
    title: ReactNode;
    subtitle: ReactNode;
  };
  Component?: ComponentType<EntityCardProps>;
  GridProps?: Grid2Props;
};

export function EntityGridLayout({
  title,
  subtitle,
  emptyState,
  variables,
  Component = EntityCard,
  GridProps
}: EntityGridLayoutProps) {
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useListEntities(variables);

  if (!isLoading && !data?.length) {
    if (emptyState) {
      return (
        <PageLayout>
          <Stack spacing={2} direction="column">
            <Typography
              gutterBottom={!subtitle}
              fontWeight={500}
              variant="h5"
              component="h1"
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography gutterBottom color="text.secondary" variant="body2">
                {subtitle}
              </Typography>
            )}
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
        <Typography
          gutterBottom={!subtitle}
          fontWeight={500}
          variant="h5"
          component="h1"
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography gutterBottom color="text.secondary" variant="body2">
            {subtitle}
          </Typography>
        )}
        <Grid container spacing={2}>
          {data?.map((entity: ListEntityItem) => (
            <Grid
              key={entity.slugId}
              xs={12}
              sm={6}
              md={4}
              lg={3}
              {...GridProps}
            >
              <Component entity={entity} />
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
    </PageLayout>
  );
}
