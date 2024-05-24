'use client';

import { useEffect } from 'react';
import markdownToTxt from 'markdown-to-txt';
// import { useGetRecentPlayed } from '../api/recent-played';
import { linearProgressClasses, Theme, useMediaQuery } from '@mui/material';
import Stack from '@mui/material/Stack';
import { alpha, styled } from '@mui/material/styles';
import LinearProgress from '@mui/material/LinearProgress';
import { getMediaPath } from '../utils/get-media-path';
import { Entity } from '@/__generated__/API';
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
import { EntityItem } from '../../api/entities/types';

export type MediaCardProps = {
  direction?: 'row' | 'column';
  compact?: boolean;
  entity: EntityItem;
};

const StyledLinearProgress = styled(LinearProgress)(({ theme }) => ({
  position: 'absolute',
  left: 4,
  bottom: 2,
  right: 4,
  zIndex: 1,
  borderRadius: 8,
  height: 3,
  [`&.${linearProgressClasses.root}`]: {
    backgroundColor: alpha(theme.palette.common.white, 0.5),
  },
  [`& .${linearProgressClasses.bar}`]: {
    backgroundColor: theme.palette.common.white,
  },
}));

export function MediaCard({
  compact,
  entity,
  direction: propDirection,
}: MediaCardProps) {

  // const { recentPlayed } = useGetRecentPlayed(entityId);
  const isMobileView = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );

  const mediaImage = entity && entity.images?.length ? entity.images[0] : undefined;
  const href = entity ? getMediaPath(entity) : undefined;

  const direction = (isMobileView ? 'column' : propDirection) || 'column';
  // const progressPercentage = recentPlayed?.playbackPercentage ?? 0;

  useEffect(() => {
    console.log('entity: ', entity);
  }, [entity])

  return (
    <Card>
      <CardActionArea disabled={!entity} href={href ?? ''}>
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
                alt={entity.title}
              />
              {/* {progressPercentage > 0 && (
                <StyledLinearProgress
                  variant="determinate"
                  value={progressPercentage}
                />
              )} */}
            </AspectRatio>
          )}
          {(!compact || direction === 'row') && (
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
                  {markdownToTxt(entity?.description ?? '')}
                </TypographyEllipsis>
              </CardContent>
              <CardActions>
                <Button
                  startIcon={<PlayCircleRoundedIcon />}
                  size="small"
                  variant="text"
                >
                  {/* {progressPercentage > 0 ? (
                    <Trans id="learn.resume">Resume</Trans>
                  ) : (
                    <Trans id="learn.play">Play</Trans>
                  )} */}
                </Button>
              </CardActions>
            </Stack>
          )}
        </Stack>
      </CardActionArea>
    </Card>
  );
}
