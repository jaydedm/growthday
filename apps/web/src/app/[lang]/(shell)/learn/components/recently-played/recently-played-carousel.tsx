'use client';

import { Carousel, CarouselProps } from '@/components/carousel';
import { useGraphqlClient } from '@/libs/amplify/client';
import { getQueryClient } from '@/libs/react-query/client';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { linearProgressClasses } from '@mui/material';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import { alpha, styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { useSuspenseQuery } from '@tanstack/react-query';
import { orderBy } from 'lodash-es';
import { ReactElement, useMemo } from 'react';
import { getRecentlyPlayed } from '../../api/recently-played/get-recently-played';
import { getRecentlyPlayedQueryKey } from '../../api/recently-played/query-options';
import { RecentlyPlayedItem } from '../../api/recently-played/types';
import { EntityCard } from '../entities/entity-card';

export type RecentlyPlayedCarouselProps = {
  title?: ReactElement;
  path?: string;
  CarouselProps?: CarouselProps;
};

const StyledLinearProgress = styled(LinearProgress)(({ theme }) => ({
  borderRadius: 8,
  height: 4,
  position: 'relative',
  [`&.${linearProgressClasses.root}`]: {
    backgroundColor: alpha(theme.palette.common.white, 0.5)
  },
  [`& .${linearProgressClasses.bar}`]: {
    backgroundColor: theme.palette.common.white
  }
}));

const StyledBox = styled(Box)(({ theme }) => ({
  position: 'absolute',
  left: 0,
  bottom: 0,
  right: 0,
  height: 24,
  zIndex: 1,
  padding: theme.spacing(1.25, 1),
  background: `linear-gradient(to bottom, transparent, ${alpha(
    theme.palette.common.black,
    0.5
  )})`
}));

export function RecentlyPlayedCarousel({
  title,
  path,
  CarouselProps
}: RecentlyPlayedCarouselProps) {
  const { i18n } = useLingui();
  const userId = authStore.get.user()?.sub;
  const owner = userId ? `${userId}::${userId}` : '';

  const graphqlClient = useGraphqlClient();
  const { data, error } = useSuspenseQuery(
    getRecentlyPlayed(graphqlClient, owner, 12)
  );

  // Cache data into the queryClient for future requests
  useMemo(() => {
    if (!data) return;

    const queryClient = getQueryClient();
    data.forEach((recentlyPlayedItem) => {
      const queryKey = getRecentlyPlayedQueryKey({
        entityId: recentlyPlayedItem.entityId
      });
      queryClient.setQueryData<RecentlyPlayedItem>(
        queryKey,
        recentlyPlayedItem as RecentlyPlayedItem
      );
    });
  }, [data]);

  if (error || !data?.length) {
    return null;
  }

  return (
    <Stack position="relative" spacing={2} direction="column">
      {title && <Typography variant="h5">{title}</Typography>}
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
        {data.map((item, index) => {
          const playbackPercentage = item.playbackPercentage ?? 0; // Default to 0 if undefined
          const childEntity =
            Array.isArray(item.children) && item.children.length
              ? orderBy(item.children, 'lastPlayedAt', 'desc')[0]
              : undefined;

          const rootSlugId = childEntity?.entityId ? item.entityId : null;
          const slugId = childEntity?.entityId
            ? childEntity.entityId
            : item.entityId;

          return (
            <EntityCard
              key={slugId}
              entity={{
                title: slugId,
                entityType: item.entityType,
                images: (item.images as any) || [],
                slugId,
                rootSlugId,
                order: index
              }}
            >
              <StyledBox>
                <StyledLinearProgress
                  aria-label={i18n.t({
                    id: 'learn.recentlyPlayedProgress',
                    message: `${playbackPercentage}% completed`,
                    values: { playbackPercentage }
                  })}
                  variant="determinate"
                  value={playbackPercentage}
                />
              </StyledBox>
            </EntityCard>
          );
        })}
      </Carousel>
    </Stack>
  );
}
