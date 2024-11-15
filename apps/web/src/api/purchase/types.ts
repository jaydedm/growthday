import { Product, PurchaseResult } from '@/api/payments/types';
import type { Schema } from '@/schema';

export type PurchaseOfferingProduct = {
  offeringId: string;
  product: Product;
};

export type PurchaseOfferType = 'ONE_TIME' | 'RECURRING';
export type PurchaseProductType = 'membership' | 'offer';

export type PurchaseFlowState = {
  offers?: Schema['purchaseOffer']['args'];
  subscription?: Schema['updateSubscription']['args'];
};

export type PurchaseResponse = {
  input: Schema['purchaseOffer']['args'] | Schema['updateSubscription']['args'];
  result?: PurchaseResult | null;
  type: PurchaseProductType;
};

export type PaymentIntent = Schema['StripeIntentResponse']['type'];
