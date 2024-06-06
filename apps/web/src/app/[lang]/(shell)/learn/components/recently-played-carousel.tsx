'use client';

import { linearProgressClasses } from '@mui/material';
import LinearProgress from '@mui/material/LinearProgress';
import { alpha, styled } from '@mui/material/styles';
import { ListRecentlyPlayedItem } from '../api/recently-played/types';
import { Carousel } from '@/components/carousel';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ReactElement } from 'react';
import { MediaCard } from './media-card';

export type RecentlyPlayedCarouselProps = {
  title: ReactElement;
  path?: string;
  items?: ListRecentlyPlayedItem[];
};

const StyledLinearProgress = styled(LinearProgress)(({ theme }) => ({
  borderRadius: 8,
  height: 4,
  position: 'relative',
  [`&.${linearProgressClasses.root}`]: {
    backgroundColor: alpha(theme.palette.common.white, 0.5),
  },
  [`& .${linearProgressClasses.bar}`]: {
    backgroundColor: theme.palette.common.white,
  },
}));

const StyledBox = styled(Box)(({ theme }) => ({
  position: 'absolute',
  left: 0,
  bottom: 0,
  right: 0,
  height: 24,
  zIndex: 1,
  padding: theme.spacing(1.25, 1),
  background: `linear-gradient(to bottom, transparent, ${alpha(theme.palette.common.black, 0.5)})`,
}));

export function RecentlyPlayedCarousel({
  title,
  items,
  path,
}: RecentlyPlayedCarouselProps) {
  if (!items?.length) {
    return null;
  }
  return (
    <Stack position="relative" spacing={2} direction="column">
      <Typography variant="h5">{title}</Typography>
      {path && (
        <Link
          sx={{
            position: 'absolute',
            top: -9,
            right: 92,
          }}
          href={path}
        >
          <Trans id="learn.viewAll">View All</Trans>
        </Link>
      )}
      <Carousel>
        {items.map((item, index) => (
          <Box position="relative" key={item.entityId} p={1}>
            <MediaCard
              entity={{
                title: '',
                entityType: item.entityType,
                images: item.images,
                slugId: item.entityId,
                rootSlugId: null,
                order: index,
              }}
            >
              <StyledBox>
                <StyledLinearProgress
                  variant="determinate"
                  value={item.playbackPercentage}
                />
              </StyledBox>
            </MediaCard>
          </Box>
        ))}
      </Carousel>
    </Stack>
  );
}
