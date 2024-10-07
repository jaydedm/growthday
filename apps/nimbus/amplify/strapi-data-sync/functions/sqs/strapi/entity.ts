import { IFile } from './file';
import { IKeywordGroup } from './keyword-groups';
import { ICommonShare } from './common-share';
import { IMedia } from './media';

/**
 * Model definition for Entity
 */
export interface IEntity {
  slugId: number;
  entityType: IEntityType;
  title: string;
  description?: string | null;
  validUntil?: string | null;
  duration?: number | null;
  visibility: IEntityVisibility;
  shareContent: ICommonShare | null;
  images?: IEntityImage[] | null;
  media?: IMedia | null;
  keywordGroups?: IKeywordGroup[] | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export interface IEntityImage {
  imageType: IEntityImageType;
  image: IFile;
}

/**
 * Enum representing a subset of entity types that are supported for
 * custom `Entity` collection. Entity types for 'COURSE', 'CHALLENGE',
 * 'EVENT', and 'MEETUP' are excluded.
 */
export enum IEntityType {
  DAILYFIRE = 'DAILYFIRE',
  REPLAY = 'REPLAY',
  FEATURED_VIDEO = 'FEATURED_VIDEO',
  GROWTH_REC = 'GROWTH_REC'
}

/**
 * Enum representing different levels of entity visibility.
 * This enum must match values in `IEntityVisibility`.
 */
export enum IEntityVisibility {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
  UNLISTED = 'UNLISTED'
}

export enum IEntityImageType {
  BACKGROUND = 'BACKGROUND',
  BANNER = 'BANNER',
  ENDED_BANNER = 'ENDED_BANNER',
  LANDSCAPE = 'LANDSCAPE',
  PORTRAIT = 'PORTRAIT',
  REPLAY_BANNER = 'REPLAY_BANNER',
  THUMBNAIL = 'THUMBNAIL',
  TITLE = 'TITLE'
}
