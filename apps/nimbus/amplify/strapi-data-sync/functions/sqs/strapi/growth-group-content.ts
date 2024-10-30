import { IGrowthGroupEvents } from './growth-group-events';
import { IGrowthGroupWebhooks } from './growth-group-webhooks';
import { IGrowthgroupsBanner } from './growthgroups-banner';
import { IGrowthgroupsCourseBanner } from './growthgroups-course-banner';
import { IGrowthgroupsModal } from './growthgroups-modal';
import { IGrowthgroupsTooltips } from './growthgroups-tooltips';
import { IGrowthgroupsUpsellContent } from './growthgroups-upsell-content';

/**
 * Model definition for growth-group-content
 */
export interface IGrowthGroupContent {
  id: number;
  banner?: IGrowthgroupsBanner;
  tooltips?: IGrowthgroupsTooltips;
  createModal?: IGrowthgroupsModal;
  updateModal?: IGrowthgroupsModal;
  communityGuidelines?: string;
  webhooks: IGrowthGroupWebhooks[];
  events: IGrowthGroupEvents[];
  upsells: IGrowthgroupsUpsellContent[];
  courseBanner?: IGrowthgroupsCourseBanner;
  premiumGrowthGroupGuidelines?: string;
  stripeConnectTermsAndConditionsUrl?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
