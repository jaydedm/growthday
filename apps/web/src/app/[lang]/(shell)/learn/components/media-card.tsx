'use client';

import { Skeleton, Theme, useMediaQuery } from '@mui/material';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { getMediaPath } from '../utils/get-media-path';
import { ListEntityItem } from '../types';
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

type MediaCardMediaProp = {
  media: ListEntityItem;
};

type MediaCardLoadingProp = {
  loading: boolean;
};

export type MediaCardProps = (MediaCardMediaProp | MediaCardLoadingProp) & {
  direction?: 'row' | 'column';
};

export function MediaCard(props: MediaCardProps) {
  const isMobileView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );

  const media = 'media' in props ? props.media : undefined;
  const loading = 'loading' in props ? props.loading : undefined;

  const mediaImage = media ? media.images?.items[0] : undefined;
  const href = media ? getMediaPath(media) : undefined;

  const direction = (isMobileView ? 'column' : props.direction) || 'column';

  return (
    <Card>
      <CardActionArea disabled={!media} href={href ?? ''}>
        <Stack spacing={0} direction={direction}>
          {((mediaImage && media) || loading) && (
            <AspectRatio
              sx={{
                width: direction === 'row' ? 296 : undefined,
                flexShrink: 0,
              }}
            >
              {loading ? (
                <Skeleton variant="rectangular" width="100%">
                  <div style={{ paddingTop: '57%' }} />
                </Skeleton>
              ) : (
                mediaImage &&
                media && (
                  <Image
                    fill
                    style={{ objectFit: 'contain' }}
                    src={mediaImage.url}
                    alt={media.title}
                  />
                )
              )}
            </AspectRatio>
          )}
          <Stack flex={1} spacing={0} direction="column">
            <CardContent
              sx={{ minHeight: direction === 'row' ? 120 : 132, pb: 0.5 }}
            >
              <TypographyEllipsis
                rows={direction === 'row' ? 1 : 2}
                gutterBottom
                variant="h6"
              >
                {loading ? (
                  direction === 'row' ? (
                    <Skeleton />
                  ) : (
                    <>
                      <Skeleton />
                      <Skeleton />
                    </>
                  )
                ) : (
                  media?.title
                )}
              </TypographyEllipsis>
              <TypographyEllipsis
                rows={direction === 'row' ? 3 : 2}
                variant="body2"
                color="text.secondary"
              >
                {loading ? (
                  direction === 'row' ? (
                    <>
                      <Skeleton />
                      <Skeleton />
                      <Skeleton />
                    </>
                  ) : (
                    <>
                      <Skeleton />
                      <Skeleton />
                    </>
                  )
                ) : (
                  media?.description
                )}
              </TypographyEllipsis>
            </CardContent>
            <CardActions>
              {loading ? (
                <Typography sx={{ width: 120, px: 1 }}>
                  <Skeleton />
                </Typography>
              ) : (
                <Button
                  startIcon={<PlayCircleRoundedIcon />}
                  size="small"
                  variant="text"
                >
                  <Trans id="learn.watchNow">Watch Now</Trans>
                </Button>
              )}
            </CardActions>
          </Stack>
        </Stack>
      </CardActionArea>
    </Card>
  );
}
