'use client';

import { RecommendedItem } from '@/__generated__/API';
import { Carousel, CarouselProps } from '@/components/carousel';
import { useGraphqlClient } from '@/libs/amplify/client';
import { Trans } from '@lingui/macro';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ComponentType, ReactElement } from 'react';
import {
  RecommenderType,
  getRecommendations
} from '../../api/recommendations/get-recommendations';
import { EntityCard, TrackingProps } from './entity-card';

export type RecommendationsEntityCarouselProps<
  T extends RecommendedItem = RecommendedItem
> = {
  title: ReactElement;
  recommenderType: RecommenderType;
  entityTypes?: string[];
  numItems?: number;
  path?: string;
  Component?: ComponentType<{ entity: T; trackingProps?: TrackingProps }>;
  CarouselProps?: CarouselProps;
};

export function RecommendationsEntityCarousel<T extends RecommendedItem>({
  title,
  recommenderType,
  entityTypes,
  numItems = 12,
  path,
  Component = EntityCard as ComponentType<{
    entity: T;
    trackingProps?: TrackingProps;
  }>,
  CarouselProps
}: RecommendationsEntityCarouselProps<T>) {
  const graphqlClient = useGraphqlClient();
  const { data, error } = useSuspenseQuery(
    getRecommendations(graphqlClient, recommenderType, entityTypes, numItems)
  );

  if (error || !data?.items?.length) {
    return null;
  }

  const items = data.items as T[];
  const interactionSessionId = data.recommendationId ?? undefined;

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
        {items.map((item: T, index: number) => (
          <Component
            key={item.slugId}
            entity={item}
            trackingProps={{
              interactionSessionId,
              parent_id: 'recommendations-entity-carousel',
              index: index
            }}
          />
        ))}
      </Carousel>
    </Stack>
  );
}
