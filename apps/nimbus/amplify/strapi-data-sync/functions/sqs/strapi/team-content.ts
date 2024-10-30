import { ISubscriptionPlans } from './subscription-plans';

/**
 * Model definition for Team-content
 */
export interface ITeamContent {
  id: number;
  heading?: string;
  subHeading?: string;
  subscription_plan?: ISubscriptionPlans;
  description?: string;
  termsAndConditions?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
