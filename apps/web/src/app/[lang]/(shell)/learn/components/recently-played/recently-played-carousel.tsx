'use client';

import { linearProgressClasses } from '@mui/material';
import LinearProgress from '@mui/material/LinearProgress';
import { alpha, styled } from '@mui/material/styles';
import { orderBy } from 'lodash-es';
import { RecentlyPlayedItem } from '../../api/recently-played/types';
import { Carousel, CarouselProps } from '@/components/carousel';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ReactElement, useMemo } from 'react';
import { EntityCard } from '../entities/entity-card';
import { useLingui } from '@lingui/react';

export type RecentlyPlayedCarouselProps = {
  title?: ReactElement;
  path?: string;
  items?: RecentlyPlayedItem[];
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
  items,
  path,
  CarouselProps
}: RecentlyPlayedCarouselProps) {
  const { i18n } = useLingui();
  const children = useMemo(
    () =>
      items?.map((item, index) => {
        const playbackPercentage = item.playbackPercentage;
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
              images: item.images as any,
              slugId,
              rootSlugId,
              order: index
            }}
          >
            <StyledBox>
              <StyledLinearProgress
                aria-label={i18n.t({
                  id: 'learn.recentlyPlayedProgress',
                  message: `{playbackPercentage}% completed`,
                  values: { playbackPercentage }
                })}
                variant="determinate"
                value={item.playbackPercentage}
              />
            </StyledBox>
          </EntityCard>
        );
      }),
    [i18n, items]
  );
  if (!items?.length) {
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
      <Carousel {...CarouselProps}>{children}</Carousel>
    </Stack>
  );
}
