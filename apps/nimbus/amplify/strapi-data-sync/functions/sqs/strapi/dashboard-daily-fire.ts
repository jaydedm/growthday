import { IEntitlementCheck } from './entitlement-check';

/**
 * Model definition for dashboard-daily-fire
 */
export interface IDashboardDailyFire {
  id: number;
  title: string;
  description?: string;
  url: string;
  entitlement?: IEntitlementCheck;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
