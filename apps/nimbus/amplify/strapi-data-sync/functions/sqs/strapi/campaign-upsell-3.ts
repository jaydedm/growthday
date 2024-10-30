import { IOffering } from './offering';

/**
 * Model definition for campaign-upsell-3
 */
export interface ICampaignUpsell3 {
  id: number;
  offering?: IOffering;
  upsellYes?: IOffering;
  upsellNo?: IOffering;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
