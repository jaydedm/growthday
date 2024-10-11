/**
 * A subset of `EntityType` enum defined in `nimbus`.
 */
export enum DatasetType {
  ITEMS = 'Items',
  USERS = 'Users'
}

/**
 * Channel with a string representation in lowercase, used primarily for events.
 */
export enum Channel {
  MOBILE = 'mobile',
  WEB = 'web'
}

/**
 * A subset of `EntityType` enum defined in `nimbus`.
 */
export enum EntityType {
  COURSE = 'COURSE',
  COURSE_LESSON = 'COURSE_LESSON',
  GROWTH_REC = 'GROWTH_REC',
  EVENT = 'EVENT',
  REPLAY = 'REPLAY'
}

/**
 * Represents an `Entity` schema defined in `nimbus`.
 */
export type Entity = {
  slugId: string;
  entityType: EntityType | string;
  title?: string | null;
  tags: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishAt?: string | null;
};

/**
 * A set of event types supported by `Video on Demand` AWS Personalize use case.
 *
 * AWS Personalize does use `watch` events for all recommenders, but do not
 * include `click` events for “Because you watched X” and “Most popular”.
 */
export enum EventType {
  CLICK = 'click',
  WATCH = 'watch'
}

/**
 * A generic object for AWS Personalize `Users` dataset.
 */
export type User<T> = {
  userId: string;
  properties: T;
};

/**
 * Represents properties from `DailyLifescore` table in `nimbus`.
 */
export type DailyLifescoreProps = {
  averageScore?: string | null;
  clarityScore?: string | null;
  courageScore?: string | null;
  energyScore?: string | null;
  influenceScore?: string | null;
  moodScore?: string | null;
  movementScore?: string | null;
  necessityScore?: string | null;
  nutritionScore?: string | null;
  productivityScore?: string | null;
  sleepScore?: string | null;
};
