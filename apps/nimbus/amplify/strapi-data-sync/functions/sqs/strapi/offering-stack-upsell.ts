import { IOffering } from './offering';
import { IOfferingStackUpsell1 } from './offering-stack-upsell-1';

/**
 * Model definition for offering-stack-upsell
 */
export interface IOfferingStackUpsell {
  id: number;
  offering?: IOffering;
  upsellYes?: IOfferingStackUpsell1;
  upsellNo?: IOfferingStackUpsell1;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
