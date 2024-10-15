import { EventRSVP, UserProfile } from '@/__generated__/API';
import { EntityItem } from '@/api/entities/types';
import { MeetupSelectedSet } from '../api/get/query-options';

export function isHost(
  meetup: MeetupSelectedSet | null | undefined,
  userProfileId: UserProfile['publicProfileId'] | null | undefined
) {
  return (
    !!meetup?.author.publicProfileId &&
    meetup.author.publicProfileId === userProfileId
  );
}

export function isAttending(eventRsvp: EventRSVP | null | undefined) {
  return !!eventRsvp;
}
