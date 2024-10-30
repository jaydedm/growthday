import { IOffers } from './offers';

/**
 * Model definition for onboardingUpsells
 */
export interface IOnboardingUpsells {
  id: number;
  order?: number;
  offer?: IOffers;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
