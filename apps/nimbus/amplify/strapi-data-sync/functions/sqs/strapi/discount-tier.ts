/**
 * Model definition for Discount Tier
 */
export interface IDiscountTier {
  id: number;
  userCount?: number;
  discountPercentage?: number;
  stripeDiscountCouponId?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
