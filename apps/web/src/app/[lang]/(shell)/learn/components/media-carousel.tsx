'use client';

import { EntityItem, SearchEntityItem } from '@/api/entities/types';
import { Carousel } from '@/components/carousel';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ReactElement } from 'react';
import { MediaCard } from './media-card';

export type MediaCarouselProps = {
  title: ReactElement;
  path?: string;
  items?: (SearchEntityItem | EntityItem)[];
  playbackPercentageMap?: Record<string, number>;
};

export function MediaCarousel({
  title,
  items,
  path,
  playbackPercentageMap,
}: MediaCarouselProps) {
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
        {items.map((item) => {
          return (
            <Box key={item.slugId} p={1}>
              <MediaCard
                compact
                entity={item}
                playbackPercentage={playbackPercentageMap?.[item.slugId]}
              />
            </Box>
          );
        })}
      </Carousel>
    </Stack>
  );
}
