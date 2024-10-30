import { IOffering } from './offering';
import { IOfferingStackUpsell3 } from './offering-stack-upsell-3';

/**
 * Model definition for offering-stack-upsell-2
 */
export interface IOfferingStackUpsell2 {
  id: number;
  offering?: IOffering;
  upsellYes?: IOfferingStackUpsell3;
  upsellNo?: IOfferingStackUpsell3;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
