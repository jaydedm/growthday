import { IOfferingStack } from './offering-stack';

/**
 * Model definition for Campaign
 */
export interface ICampaign {
  id: number;
  readableTitle: string;
  slugId: string;
  isDefault?: boolean;
  offeringStack?: IOfferingStack;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
