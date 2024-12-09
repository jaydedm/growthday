import { IFile } from './file';
import { IMedia } from './media';
import { IOfferingOverrides } from './offering-overrides';
import { IProduct } from './product';

/**
 * Model definition for Offering
 */
export interface IOffering {
  id: number;
  slugId: string;
  readableTitle: string;
  type?: EnumOfferingType;
  image?: IFile;
  media?: IMedia;
  heading?: string;
  description?: string;
  cta?: string;
  redirectUrl?: string;
  products?: IProduct[];
  overrides?: IOfferingOverrides;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export enum EnumOfferingType {
  DAILYFIRE = 'DAILYFIRE',
  COURSE = 'COURSE',
  EVENT = 'EVENT',
  FEATURED_VIDEO = 'FEATURED_VIDEO',
  CHALLENGE = 'CHALLENGE',
  TEAM = 'TEAM',
  GIFT = 'GIFT'
}
