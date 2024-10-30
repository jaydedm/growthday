import { ICommonShare } from './common-share';
import { IEntitlementCheck } from './entitlement-check';
import { IGrowthgroupsUpsellContentLevel } from './growthgroups-upsell-content-level';
import { IMedia } from './media';

/**
 * Model definition for featured-video
 */
export interface IFeaturedVideo {
  id: number;
  shareContent?: ICommonShare;
  media?: IMedia;
  title?: string;
  description?: string;
  publish_at?: string;
  levels: IGrowthgroupsUpsellContentLevel[];
  entitlement?: IEntitlementCheck;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
