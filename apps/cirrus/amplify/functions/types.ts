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
  id: string;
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
 * As defined for RudderStack API call spec
 * @see {@link https://www.rudderstack.com/docs/event-spec/standard-events/#supported-api-calls}
 */
export enum RudderEventType {
  PAGE = 'page',
  TRACK = 'track'
}

/**
 * A subset of our events.
 * Note: To avoid casing issues, compare in lowercase.
 */
export enum RudderEventName {
  CLICK = 'click',
  ELEMENT_VISIBLE = 'element visible',
  LIFESCORE_COMPLETED = 'lifescore_completed',
  VIDEO_PLAYBACK_STARTED = 'video playback started'
}

/** RudderStack generic event envelope */
export interface RudderAwsEventBridgeEvent<T> {
  'detail-type': string;
  detail: RudderEvent<T>;
  source: string;
  time: string;
}

export interface RudderEvent<T> {
  channel: string;
  context: any;
  event?: RudderEventName | string | undefined;
  messageId: string;
  originalTimestamp: string;
  properties: T;
  receivedAt: string;
  sentAt: string;
  timestamp: string;
  type: RudderEventType;
  userId: string;
}
