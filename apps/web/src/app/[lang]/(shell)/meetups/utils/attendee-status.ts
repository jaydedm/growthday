import { EventRSVP } from '@/api/events/rsvp/query-options';
import { MeetupSelectedSet } from '../api/get/query-options';
import type { Schema } from '@/schema';

type UserProfile = Schema['UserProfile']['type'];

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
