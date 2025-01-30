import { Product } from '@/api/payments/types';
import { OfferingGql } from '@/app/[lang]/(setup)/campaign/[slug]/api/types';
import { Offering } from '@/entitlements/types';

export type PurchaseOfferingProduct = {
  offering: Offering | OfferingGql;
  product: Product;
};
