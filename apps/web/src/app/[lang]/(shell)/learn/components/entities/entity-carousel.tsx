'use client';

import { EntityLiveState, EntityType } from '@/__generated__/API';
import { browseEntities } from '@/api/entities/browse-entities';
import { Carousel, CarouselProps } from '@/components/carousel';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { Trans } from '@lingui/macro';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ComponentType, ReactElement } from 'react';
import { EntityCard } from './entity-card';

export type SearchHitEntity = Schema['searchHitEntity']['type'];

export type EntityCarouselProps<T = SearchHitEntity> = {
  title: ReactElement;
  entityType: EntityType;
  liveState?: EntityLiveState | undefined;
  sortField?: string | undefined;
  sortDirection?: 'ASC' | 'DESC' | undefined;
  numItems?: number;
  path?: string;
  Component?: ComponentType<{ entity: T }>;
  CarouselProps?: CarouselProps;
};

export function EntityCarousel<T = SearchHitEntity>({
  title,
  entityType,
  liveState,
  sortField,
  sortDirection,
  numItems = 12,
  path,
  Component = EntityCard as ComponentType<{ entity: T }>,
  CarouselProps
}: EntityCarouselProps<T>) {
  const graphqlClient = useGraphqlClient();
  const { data, error } = useSuspenseQuery(
    browseEntities(graphqlClient, entityType, {
      liveState,
      sortField,
      sortDirection,
      numResults: numItems
    })
  );

  if (error || !data?.hits?.length) {
    return null;
  }

  const items = data.hits as T[];

  return (
    <Stack position="relative" spacing={2} direction="column">
      <Typography variant="h5">{title}</Typography>
      {path && (
        <Link
          sx={{
            position: 'absolute',
            top: -9,
            right: 92
          }}
          href={path}
        >
          <Trans id="learn.viewAll">View All</Trans>
        </Link>
      )}
      <Carousel {...CarouselProps}>
        {items.map((item) => (
          <Component
            key={(item as any)._source.slugId}
            entity={(item as any)._source}
          />
        ))}
      </Carousel>
    </Stack>
  );
}
