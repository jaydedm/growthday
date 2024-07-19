/**
 * Model definition for access
 */
export interface IAccess {
  id: number;
  isPreview?: boolean;
  isFree?: boolean;
  isUltra?: boolean;
  isCHPC?: boolean;
  minSubscriptionLevel?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
