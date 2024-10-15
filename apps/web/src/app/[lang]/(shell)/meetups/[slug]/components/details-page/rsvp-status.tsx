'use client';
import { EntityItem } from '@/api/entities/types';
import { useGetEntity } from '@/api/entities/use-get-entity';
import { Trans } from '@lingui/macro';
import { isAttending, isHost } from '../../../utils/attendee-status';
import { Chip } from '@mui/material';
import { AccountCircle, CheckCircle } from '@mui/icons-material';
import { useStreamEventRsvp } from '@/api/events/rsvp/read-client';
import { useStreamCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { useGetMeetup } from '../../../api/get/get-client';

export type RsvpStatusProps = {
  meetupSlug: EntityItem['slugId'];
};

export function RsvpStatus({ meetupSlug }: RsvpStatusProps) {
  const { data: meetup } = useGetMeetup(meetupSlug);

  const { data: eventRsvp } = useStreamEventRsvp(meetupSlug);
  const { data: currentUserProfile } = useStreamCurrentUserProfile();

  if (!meetup) {
    return null;
  }

  if (isHost(meetup, currentUserProfile?.publicProfileId)) {
    return (
      <Chip
        sx={{ backgroundColor: (theme) => theme.palette.background.paper }}
        icon={<AccountCircle color="secondary" />}
        label={<Trans id="meetups.details.rsvp-status.host">Host</Trans>}
      />
    );
  }

  if (isAttending(eventRsvp)) {
    return (
      <Chip
        sx={{ backgroundColor: (theme) => theme.palette.background.paper }}
        icon={<CheckCircle color="success" />}
        label={
          <Trans id="meetups.details.rsvp-status.attending">
            You are going!
          </Trans>
        }
      />
    );
  }
  return null;
}
