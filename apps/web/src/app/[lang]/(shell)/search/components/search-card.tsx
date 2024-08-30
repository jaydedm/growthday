'use client';

import { EntityImageType } from '@/__generated__/API';
import { SearchEntityItem } from '@/api/entities/types';
import { AspectRatio } from '@/components/aspect-ratio';
import { TypographyEllipsis } from '@/components/typography-ellipsis';
import { findEntityImages } from '@/utils/find-entity';
import { getEntityPath } from '@/utils/get-entity-path';
import { Trans } from '@lingui/macro';
import PlayCircleRoundedIcon from '@mui/icons-material/PlayCircleRounded';
import { Skeleton, Theme, useMediaQuery } from '@mui/material';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import { htmlToText } from 'html-to-text';
import Image from 'next/image';
import { useEffect, useState } from 'react';

export type SearchItemProps = {
  entity: SearchEntityItem;
};

export function SearchCard({ entity }: SearchItemProps) {
  const [imageLoading, setImageLoading] = useState(true);
  const isMobileView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );
  const direction = isMobileView ? 'column' : 'row';
  const href = entity ? getEntityPath(entity) : undefined;

  const mediaImage = Array.isArray(entity.images)
    ? findEntityImages(
        entity,
        EntityImageType.TITLE,
        EntityImageType.BACKGROUND,
        EntityImageType.THUMBNAIL,
        EntityImageType.LANDSCAPE,
        EntityImageType.PORTRAIT
      )[0] || entity.images[0]
    : undefined;

  useEffect(() => {
    if (!mediaImage) {
      setImageLoading(false);
    }
  }, [mediaImage]);

  return (
    <Card elevation={0}>
      <CardActionArea href={href ?? ''}>
        <Stack spacing={0} direction={direction}>
          <AspectRatio
            sx={{
              width: direction === 'row' ? 296 : undefined,
              flexShrink: 0
            }}
          >
            {mediaImage ? (
              <Image
                fill
                style={{ objectFit: 'contain', borderRadius: 6 }}
                src={mediaImage.url}
                alt={entity.title ?? ''}
                onLoadingComplete={() => setImageLoading(false)}
              />
            ) : (
              <Skeleton
                variant="rectangular"
                width="100%"
                height="100%"
                sx={{ borderRadius: 1 }}
                animation={false}
              />
            )}
            {imageLoading && (
              <Skeleton
                variant="rectangular"
                width="100%"
                height="100%"
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  zIndex: 1,
                  borderRadius: 1
                }}
              />
            )}
          </AspectRatio>

          {direction === 'row' && (
            <Stack flex={1} spacing={0} direction="column">
              <CardContent
                sx={{ minHeight: direction === 'row' ? 120 : 132, pb: 0.5 }}
              >
                <TypographyEllipsis
                  rows={direction === 'row' ? 1 : 2}
                  gutterBottom
                  variant="h6"
                >
                  {entity?.title}
                </TypographyEllipsis>
                <TypographyEllipsis
                  rows={direction === 'row' ? 3 : 2}
                  variant="body2"
                  color="text.secondary"
                >
                  {htmlToText(entity?.description ?? '')}
                </TypographyEllipsis>
              </CardContent>
              <CardActions>
                <Button
                  startIcon={<PlayCircleRoundedIcon />}
                  size="small"
                  variant="text"
                >
                  <Trans id="learn.play">Play</Trans>
                </Button>
              </CardActions>
            </Stack>
          )}
        </Stack>
      </CardActionArea>
    </Card>
  );
}
