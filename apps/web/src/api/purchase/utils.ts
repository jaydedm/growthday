import { ProductSubscriptionGroup } from '@/__generated__/API';
import { Product } from '@/api/payments/types';
import { PurchaseOfferType } from './types';

export function isMembershipProduct(product?: Product) {
  return (
    product?.subscriptionGroup === ProductSubscriptionGroup.MEMBERSHIP_PLANS
  );
}

export function getOfferType(product: Product): PurchaseOfferType {
  return product.billingInterval === 'ONE_TIME' ? 'ONE_TIME' : 'RECURRING';
}
