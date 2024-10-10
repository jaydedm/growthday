import { ICommonShare } from './common-share';
import { IEntityImage } from './entity-image';
import { IKeywordGroup } from './keyword-group';
import { IMedia } from './media';

/**
 * Model definition for Entity
 */
export interface IEntity {
  id: number;
  slugId: string;
  entityType: EnumEntityEntityType;
  title: string;
  description?: string;
  validUntil?: string;
  duration?: number;
  visibility: EnumEntityVisibility;
  shareContent?: ICommonShare;
  images: IEntityImage[];
  media?: IMedia;
  keywordGroups?: IKeywordGroup[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export enum EnumEntityEntityType {
  DAILYFIRE = 'DAILYFIRE',
  REPLAY = 'REPLAY',
  FEATURED_VIDEO = 'FEATURED_VIDEO',
  GROWTH_REC = 'GROWTH_REC'
}

export enum EnumEntityVisibility {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
  UNLISTED = 'UNLISTED'
}
