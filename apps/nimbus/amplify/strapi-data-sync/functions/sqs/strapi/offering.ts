import {IFile} from './file';
import {IOfferingFeatures} from './offering-features';
import {IOfferingOverrides} from './offering-overrides';
import {IProduct} from './product';

/**
 * Model definition for Offering
 */
export interface IOffering {
  id: number;
  title: string;
  slugId: string;
  isDefault?: boolean;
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
