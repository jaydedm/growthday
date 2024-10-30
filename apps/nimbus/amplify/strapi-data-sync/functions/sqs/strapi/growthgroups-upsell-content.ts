import { IGrowthgroupsUpsellContentLevel } from './growthgroups-upsell-content-level';
import { IGrowthgroupsUpsellContentRole } from './growthgroups-upsell-content-role';

/**
 * Model definition for Growthgroups-upsell-content
 */
export interface IGrowthgroupsUpsellContent {
  id: number;
  title?: string;
  description?: string;
  buttonText?: string;
  levels: IGrowthgroupsUpsellContentLevel[];
  roles: IGrowthgroupsUpsellContentRole[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
