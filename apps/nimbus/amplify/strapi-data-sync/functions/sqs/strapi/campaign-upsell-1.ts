import { ICampaignUpsell2 } from './campaign-upsell-2';
import { IOffering } from './offering';

/**
 * Model definition for campaign-upsell-1
 */
export interface ICampaignUpsell1 {
  id: number;
  offering?: IOffering;
  upsellYes?: ICampaignUpsell2;
  upsellNo?: ICampaignUpsell2;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
