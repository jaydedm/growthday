'use client';

import { Theme, useMediaQuery } from '@mui/material';
import Stack from '@mui/material/Stack';
import { getMediaPath } from '../utils/get-media-path';
import { ListMediaItem } from '../types';
import { AspectRatio } from '@/components/aspect-ratio';
import { TypographyEllipsis } from '@/components/typography-ellipsis';
import { Trans } from '@lingui/macro';
import PlayCircleRoundedIcon from '@mui/icons-material/PlayCircleRounded';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Image from 'next/image';

export type MediaCardProps = {
  media: ListMediaItem;
  direction?: 'row' | 'column';
};

export function MediaCard({ media, direction }: MediaCardProps) {
  const isMobileView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );
  const mediaImage = media.images?.items[0];
  const href = getMediaPath(media);

  direction = (isMobileView ? 'column' : direction) || 'column';

  return (
    <Card>
      <CardActionArea href={href}>
        <Stack spacing={0} direction={direction}>
          {mediaImage && (
            <AspectRatio
              sx={{
                width: direction === 'row' ? 296 : undefined,
                flexShrink: 0,
              }}
            >
              <Image
                fill
                style={{ objectFit: 'contain' }}
                src={mediaImage.url}
                alt={media.title}
              />
            </AspectRatio>
          )}
          <Stack spacing={0} direction="column">
            <CardContent
              sx={{ minHeight: direction === 'row' ? 120 : 132, pb: 0.5 }}
            >
              <TypographyEllipsis
                rows={direction === 'row' ? 1 : 2}
                gutterBottom
                variant="h6"
              >
                {media.title}
              </TypographyEllipsis>
              <TypographyEllipsis
                rows={direction === 'row' ? 3 : 2}
                variant="body2"
                color="text.secondary"
              >
                {media.description}
              </TypographyEllipsis>
            </CardContent>
            <CardActions>
              <Button
                startIcon={<PlayCircleRoundedIcon />}
                size="small"
                variant="text"
              >
                <Trans id="learn.watchNow">Watch Now</Trans>
              </Button>
            </CardActions>
          </Stack>
        </Stack>
      </CardActionArea>
    </Card>
  );
}
