import { IFile } from './file';
import { IOfferingFeatures } from './offering-features';
import { IOfferingOverrides } from './offering-overrides';
import { IProduct } from './product';

/**
 * Model definition for Offering
 */
export interface IOffering {
  id: number;
  title: string;
  type?: EnumOfferingType;
  image: IFile;
  description?: string;
  cta?: string;
  products?: IProduct[];
  features: IOfferingFeatures[];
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
  CHALLENGE = 'CHALLENGE'
}
