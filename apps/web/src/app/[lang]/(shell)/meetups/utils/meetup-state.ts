import { MeetupLiveState } from '@/__generated__/API';
import { MeetupSelectedSet } from '../api/get/query-options';

/**
 * Checks if a meetup is currently live.
 *
 * @param meetup - The meetup to check
 * @returns True if the meetup is live, false otherwise
 */
export function isMeetupLive(meetup: MeetupSelectedSet | null | undefined) {
  // Check if the meetup exists and its liveState is set to LIVE
  return meetup?.liveState === MeetupLiveState.LIVE;
}

/**
 * Checks if a meetup has ended
 *
 * @param meetup - The meetup to check
 * @returns True if the meetup has ended, false otherwise
 */
export function hasMeetupEnded(meetup: MeetupSelectedSet | null | undefined) {
  // Check if the meetup exists and its liveState is set to LIVE
  return meetup?.liveState === MeetupLiveState.ENDED;
}

/**
 * Checks if a meetup is canceled
 *
 * @param meetup - The meetup to check
 * @returns True if the meetup has canceled, false otherwise
 */
export function isMeetupCanceled(meetup: MeetupSelectedSet | null | undefined) {
  // Check if the meetup exists and its liveState is set to LIVE
  return meetup?.liveState === MeetupLiveState.CANCELED;
}
