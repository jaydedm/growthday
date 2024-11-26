import { IOffering } from './offering';
import { IOfferingStackUpsell } from './offering-stack-upsell';

/**
 * Model definition for Offering Stack
 */
export interface IOfferingStack {
  id: number;
  slugId: string;
  readableTitle: string;
  offering?: IOffering;
  orderBump?: IOffering;
  upsell?: IOfferingStackUpsell;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
