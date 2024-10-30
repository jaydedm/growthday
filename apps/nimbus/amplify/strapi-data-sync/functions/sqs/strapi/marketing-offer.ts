import { IMarketingLinkedOffers } from './marketing-linked-offers';
import { IOffers } from './offers';

/**
 * Model definition for marketing-offer
 */
export interface IMarketingOffer {
  id: number;
  offer?: IOffers;
  orderBump?: IOffers;
  onboardingUpsells: IMarketingLinkedOffers[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
