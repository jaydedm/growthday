'use client';

import { RecentlyPlayedCard } from './recently-played-card';
import { Carousel, CarouselProps } from '@/components/carousel';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { ReactElement } from 'react';
import { listRecentlyPlayed } from '../../api/recently-played/list-recently-played';

export type RecentlyPlayedCarouselProps = {
  title?: ReactElement;
  path?: string;
  CarouselProps?: CarouselProps;
};

export function RecentlyPlayedCarousel({
  title,
  path = '/learn/continue',
  CarouselProps
}: RecentlyPlayedCarouselProps) {
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId() ?? '';

  const graphqlClient = useGraphqlClient();
  const { data, error } = useSuspenseInfiniteQuery(
    listRecentlyPlayed(graphqlClient, userId, 50)
  );

  if (error || !data?.length) {
    return null;
  }

  return (
    <Box display="flex" flexDirection="column" gap={2} position="relative">
      {title && <Typography variant="h5">{title}</Typography>}
      {path && (
        <Link
          sx={{
            position: 'absolute',
            top: title ? 5 : -42,
            right: 92
          }}
          href={path}
        >
          <Trans id="learn.viewAll">View All</Trans>
        </Link>
      )}
      <Carousel {...CarouselProps}>
        {data.map((item, index) => (
          <RecentlyPlayedCard
            key={`${item.id}-${item.entityId}-${item.entityType}-${index}`}
            item={item}
            index={index}
          />
        ))}
      </Carousel>
    </Box>
  );
}
