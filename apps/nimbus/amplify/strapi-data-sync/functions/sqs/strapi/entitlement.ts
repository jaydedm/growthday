/**
 * Model definition for Entitlement
 */
export interface IEntitlement {
  id: number;
  identifier: string;
  description?: string;
  revenueCatEntitlementId?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
