import { IEntitlement } from './entitlement';

/**
 * Model definition for EntitlementCheck
 */
export interface IEntitlementCheck {
  id: number;
  requiredEntitlements?: IEntitlement[];
  enforceEntitlementsAt?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
