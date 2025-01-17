/**
 * The event represents a manual trigger for email or push notifications
 * for Meetup.
 */
export interface MeetupNotificationEvent {
  slugId: string;
  campaignId?: string | undefined;
}

export interface UserWithIds {
  userId: string;
  userUuid: string;
}
