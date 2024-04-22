import { compact } from '@/utils/compact';
import { MediaCard } from './media-card';
import { ListEntityData } from '../types';
import { Carousel } from '@/components/carousel';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ReactElement } from 'react';

export type MediaCarouselProps = {
  path: string;
  title: ReactElement;
  items?: ListEntityData | null;
};

export function MediaCarousel({ title, items, path }: MediaCarouselProps) {
  if (!items?.length) {
    return null;
  }
  return (
    <Stack position="relative" spacing={2} direction="column">
      <Typography variant="h5">{title}</Typography>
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
      <Carousel>
        {compact(items).map((item) => {
          return (
            <Box key={item.id} p={1}>
              <MediaCard media={item} />
            </Box>
          );
        })}
      </Carousel>
    </Stack>
  );
}
