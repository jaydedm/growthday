'use client';

import { EntityLiveState, EntityType } from '@/__generated__/API';
import { browseEntities } from '@/api/entities/browse-entities';
import { Carousel, CarouselProps } from '@/components/carousel';
import { useGraphqlClient } from '@/libs/amplify/client';
import type { Schema } from '@/schema';
import { Trans } from '@lingui/macro';
import { Box } from '@mui/material';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ComponentType, ReactElement } from 'react';
import { EntityCard, EntityCardProps } from './entity-card';
import { TypographyEllipsis } from '@/components/typography-ellipsis';

export type SearchHitEntity = Schema['searchHitEntity']['type'];

export type EntityCarouselProps<T = SearchHitEntity, P = {}> = {
  title: ReactElement;
  entityType: EntityType;
  liveState?: EntityLiveState | undefined;
  tags?: string[];
  sortField?: string | undefined;
  sortDirection?: 'ASC' | 'DESC' | undefined;
  userEntitlements?: string[];
  numItems?: number;
  path?: string;
  Component?: ComponentType<P>;
  entityCardProps?: Omit<P, 'entity'>;
  carouselProps?: CarouselProps;
};

export function EntityCarousel<T = SearchHitEntity, P = EntityCardProps>({
  title,
  entityType,
  liveState,
  tags,
  sortField,
  sortDirection,
  userEntitlements,
  numItems = 12,
  path,
  Component = EntityCard as ComponentType<P>,
  entityCardProps,
  carouselProps
}: EntityCarouselProps<T, P>) {
  const graphqlClient = useGraphqlClient();

  const { data, error } = useSuspenseQuery(
    browseEntities(graphqlClient, entityType, {
      liveState,
      tags,
      sortField,
      sortDirection,
      userEntitlements,
      numResults: numItems
    })
  );

  if (error || !data?.hits?.length) {
    return null;
  }

  const items = data.hits as T[];

  return (
    <Stack position="relative" spacing={2} direction="column">
      
      <Box maxWidth="calc(100% - 170px)}">
        <TypographyEllipsis variant="h5">{title}</TypographyEllipsis>
      </Box>
      
      {path && (
        <Link
          sx={{
            position: 'absolute',
            top: -11,
            right: 92
          }}
          href={path}
        >
          <Trans id="learn.viewAll">View All</Trans>
        </Link>
      )}
      <Carousel {...carouselProps}>
        {items.map((item) => (
          <Component
            key={(item as any)._source.id}
            entity={(item as any)._source}
            {...(entityCardProps as P)}
          />
        ))}
      </Carousel>
    </Stack>
  );
}
