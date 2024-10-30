import { ICampaignUpsell1 } from './campaign-upsell-1';
import { IOffering } from './offering';

/**
 * Model definition for campaign-upsell
 */
export interface ICampaignUpsell {
  id: number;
  offering?: IOffering;
  upsellYes?: ICampaignUpsell1;
  upsellNo?: ICampaignUpsell1;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
