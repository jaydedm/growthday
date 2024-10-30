import { IOfferingStack } from './offering-stack';

/**
 * Model definition for Campaign
 */
export interface ICampaign {
  id: number;
  title?: string;
  slugId?: string;
  isDefault?: boolean;
  offering_stack?: IOfferingStack;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
