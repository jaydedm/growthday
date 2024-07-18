import type { Schema } from '@/schema';

export type ReferralProfile = Schema['getReferralProfile']['returnType'];
export type ReferralEarningsSummary =
  Schema['getReferralEarningsSummary']['returnType'];
export type ReferralTransactions =
  NonNullable<ReferralEarningsSummary>['transactions'];
