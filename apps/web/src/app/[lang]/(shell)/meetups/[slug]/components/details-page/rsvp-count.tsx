'use client';
import { EntityItem } from '@/api/entities/types';
import { Plural } from '@lingui/macro';
import { Typography } from '@mui/material';
import { useGetMeetup } from '../../../api/get/get-client';

export type RsvpCountProps = {
  meetupSlug: EntityItem['slugId'];
};

export function RsvpCount({ meetupSlug }: RsvpCountProps) {
  const { data: meetup } = useGetMeetup(meetupSlug);
  // Min 1 RSVP for the host
  const rsvpCount = meetup?.socialProof?.rsvpCount || 0;

  return (
    <Typography color="text.secondary" variant="body2">
      <Plural
        id="meetups.details.rsvpCount"
        value={rsvpCount}
        one={'# RSVP'}
        other={'# RSVPs'}
      />
    </Typography>
  );
}
