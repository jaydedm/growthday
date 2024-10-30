import { IDashboardDailyFire } from './dashboard-daily-fire';
import { IDashboardEveningReview } from './dashboard-evening-review';
import { IDashboardFeaturedVideo } from './dashboard-featured-video';
import { IDashboardMorningReview } from './dashboard-morning-review';

/**
 * Model definition for Dashboard
 */
export interface IDashboard {
  id: number;
  date: string;
  dailyFire: IDashboardDailyFire;
  morningReview: IDashboardMorningReview;
  featuredVideo: IDashboardFeaturedVideo;
  eveningReview: IDashboardEveningReview;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
