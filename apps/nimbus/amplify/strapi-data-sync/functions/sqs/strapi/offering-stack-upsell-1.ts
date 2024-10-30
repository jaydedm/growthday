import { IOffering } from './offering';
import { IOfferingStackUpsell2 } from './offering-stack-upsell-2';

/**
 * Model definition for offering-stack-upsell-1
 */
export interface IOfferingStackUpsell1 {
  id: number;
  offering?: IOffering;
  upsellYes?: IOfferingStackUpsell2;
  upsellNo?: IOfferingStackUpsell2;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
