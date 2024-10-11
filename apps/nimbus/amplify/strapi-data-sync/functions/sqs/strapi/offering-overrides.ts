/**
 * Model definition for offering-overrides
 */
export interface IOfferingOverrides {
  id: number;
  skipCreditCard?: boolean;
  trialDuration?: number;
  trialFrequency?: EnumOfferingOverridesTrialFrequency;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export enum EnumOfferingOverridesTrialFrequency {
  DAY = 'DAY',
  MONTH = 'MONTH',
  YEAR = 'YEAR',
}
