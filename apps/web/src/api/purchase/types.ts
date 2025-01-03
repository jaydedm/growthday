import { Product } from '@/api/payments/types';

export type PurchaseOfferingProduct = {
  offeringId: string;
  product: Product;
};
