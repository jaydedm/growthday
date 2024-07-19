/**
 * Model definition for Licenses
 */
export interface ILicenses {
  id: number;
  CHALLENGE_ALL_ACCESS?: boolean;
  GOAL_ALL_ACCESS?: boolean;
  JOURNAL_ALL_ACCESS?: boolean;
  LIFESCORE_ALL_ACCESS?: boolean;
  PLAN_ALL_ACCESS?: boolean;
  GROWTHGROUP_ALL_ACCESS?: boolean;
  EVENT_ALL_ACCESS?: boolean;
  VIDEO_COURSE_ALL_ACCESS?: boolean;
  AUDIO_COURSE_ALL_ACCESS?: boolean;
  GOAL_LIMITED_ACCESS?: boolean;
  JOURNAL_LIMITED_ACCESS?: boolean;
  PLAN_LIMITED_ACCESS?: boolean;
  COMMUNITY_ALL_ACCESS?: boolean;
  WORKSHOP_LIVE_ACCESS?: boolean;
  EVENT_PAST_ACCESS?: boolean;
  AI_BOT_ACCESS?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
