'use client';

import { EntityItem } from '@/app/[lang]/(shell)/api/entities/types';
import { useEffect } from 'react';
import compact from 'lodash-es/compact';
import { MediaCard } from './media-card';
import { Carousel } from '@/components/carousel';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ReactElement, ReactNode } from 'react';

export type MediaCarouselProps = {
  title: ReactElement;
  path?: string;
  items?: EntityItem[];
};

export function MediaCarousel({ title, items, path }: MediaCarouselProps) {
  const filteredItems = compact(items);

  useEffect(() => {
    console.log('items: ', items);
  }, [items]);

  if (!filteredItems.length) {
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
        {filteredItems.map((item) => {
          return (
            <Box key={item.slugId} p={1}>
              <MediaCard compact entity={item} />
            </Box>
          );
        })}
      </Carousel>
    </Stack>
  );
}
