import { IEntitlementCheck } from './entitlement-check';
import { IMedia } from './media';

/**
 * Model definition for dashboard-featured-video
 */
export interface IDashboardFeaturedVideo {
  id: number;
  title?: string;
  description?: string;
  media?: IMedia;
  entitlement?: IEntitlementCheck;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
