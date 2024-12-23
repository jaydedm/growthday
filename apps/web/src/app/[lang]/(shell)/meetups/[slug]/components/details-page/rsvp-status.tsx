'use client';
import { useStreamEventRsvp } from '@/api/events/rsvp/read-client';
import { useStreamCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/client';
import { Trans } from '@lingui/macro';
import { AccountCircle, CheckCircle } from '@mui/icons-material';
import { Chip } from '@mui/material';
import { useGetMeetup } from '../../../api/get/get-client';
import { isAttending, isHost } from '../../../utils/attendee-status';
import { MeetupSelectedSet } from '../../../api/get/query-options';
import { EventAutoRsvp } from '@/app/[lang]/(shell)/learn/components/live-events/live-event-auto-join';
import { EventRsvpParentType, MeetupLiveState } from '@/__generated__/API';

export type RsvpStatusWithMeetupProps = {
  meetup: MeetupSelectedSet;
};

export function RsvpStatusWithMeetup({ meetup }: RsvpStatusWithMeetupProps) {
  const { data: eventRsvp } = useStreamEventRsvp(meetup.slugId);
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
        label={<Trans id="meetups.details.rsvp-status.attending">Going</Trans>}
      />
    );
  }
  return null;
}

export type RsvpStatusProps = {
  meetupSlug: MeetupSelectedSet['slugId'];
};

export function RsvpStatus({ meetupSlug }: RsvpStatusProps) {
  const { data: meetup } = useGetMeetup(meetupSlug);

  if (!meetup) {
    return null;
  }

  return (
    <>
      <RsvpStatusWithMeetup meetup={meetup} />;
      <EventAutoRsvp
        parentId={meetup.slugId}
        parentType={EventRsvpParentType.MEETUP}
        startTime={meetup?.startTime ?? ''}
        liveState={meetup?.liveState as MeetupLiveState}
      />
    </>
  );
}
