'use client';

import { hasMeetupEnded, isMeetupCanceled } from '../../../utils/meetup-state';
import { Trans } from '@lingui/macro';
import { Box, Typography } from '@mui/material';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { useGetMeetup } from '../../../api/get/get-client';

export type EndedCanceledThumbnailBannerProps = {
  meetupSlug: MeetupSelectedSet['slugId'];
};

export function EndedCanceledThumbnailBanner({
  meetupSlug
}: EndedCanceledThumbnailBannerProps) {
  const { data: meetup } = useGetMeetup(meetupSlug);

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
  } else if (isMeetupCanceled(meetup)) {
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
          <Trans id="meetups.details.canceled-thumbnail-banner">
            The meetup is canceled
          </Trans>
        </Typography>
      </Box>
    );
  }

  return null;
}
