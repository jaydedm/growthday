/**
 * A subset of `EntityType` enum defined in `nimbus`.
 */
export enum EntityType {
  COURSE = 'COURSE',
  COURSE_LESSON = 'COURSE_LESSON',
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
  createdAt?: string | null;
  updatedAt?: string | null;
  publishAt?: string | null;
  [key: string]: any;
};
