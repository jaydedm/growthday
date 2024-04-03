import { MediaCard } from './media-card';
import { ListMediaData } from '../types';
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
  media: ListMediaData;
};

export function MediaCarousel({ title, media, path }: MediaCarouselProps) {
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
        {media?.items.map((media) => {
          if (!media) {
            return null;
          }
          return (
            <Box key={media.id} p={1}>
              <MediaCard media={media} path={path} />
            </Box>
          );
        })}
      </Carousel>
    </Stack>
  );
}
