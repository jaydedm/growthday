import { IOffers } from './offers';

/**
 * Model definition for marketing-linked-offers
 */
export interface IMarketingLinkedOffers {
  id: number;
  offer?: IOffers;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
