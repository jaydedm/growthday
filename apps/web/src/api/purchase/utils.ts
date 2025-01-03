import { ProductSubscriptionGroup } from '@/__generated__/API';
import { Product } from '@/api/payments/types';

export function isMembershipProduct(product?: Product) {
  return (
    product?.subscriptionGroup === ProductSubscriptionGroup.MEMBERSHIP_PLANS
  );
}
