import { ICampaignUpsell3 } from './campaign-upsell-3';
import { IOffering } from './offering';

/**
 * Model definition for campaign-upsell-2
 */
export interface ICampaignUpsell2 {
  id: number;
  offering?: IOffering;
  upsellYes?: ICampaignUpsell3;
  upsellNo?: ICampaignUpsell3;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
