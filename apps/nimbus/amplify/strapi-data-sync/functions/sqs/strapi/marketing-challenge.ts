import { IChallenges } from './challenges';
import { IMarketingLinkedOffers } from './marketing-linked-offers';

/**
 * Model definition for marketing-challenge
 */
export interface IMarketingChallenge {
  id: number;
  challenge?: IChallenges;
  onboardingUpsells: IMarketingLinkedOffers[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
