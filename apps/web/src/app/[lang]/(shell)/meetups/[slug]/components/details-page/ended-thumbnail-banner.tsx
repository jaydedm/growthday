'use client';

import { EntityItem } from '@/api/entities/types';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { hasMeetupEnded } from '../../../utils/meetup-state';
import { Trans } from '@lingui/macro';
import { Box, Typography } from '@mui/material';

export type EndedThumbnailBannerProps = {
  meetupSlug: EntityItem['slugId'];
};

export function EndedThumbnailBanner({
  meetupSlug
}: EndedThumbnailBannerProps) {
  const { data: meetup } = useGetEntity({ slugId: meetupSlug });

  if (hasMeetupEnded(meetup)) {
    return (
      <Box
        sx={(theme) => {
          const background = theme.palette.grey[600];
          return {
            position: 'absolute',
            right: 0,
            left: 0,
            bottom: 0,
            zIndex: 2,
            p: 1,
            backgroundColor: background,
            color: theme.palette.getContrastText(background)
          };
        }}
      >
        <Typography align="center" variant="subtitle2" fontStyle="italic">
          <Trans id="meetups.details.ended-thumbnail-banner">
            The meetup has ended
          </Trans>
        </Typography>
      </Box>
    );
  }

  return null;
}
