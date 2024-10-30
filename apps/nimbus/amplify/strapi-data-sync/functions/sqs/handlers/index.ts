import { SyncHandler } from '../sync-handler';
import { CampaignHandler } from './campaign';
import { ChallengeHandler } from './challenge';
import { CourseHandler } from './course';
import { DailyFireHandler } from './daily-fire';
import { DashboardCardHandler } from './dashboard-card';
import { EntityHandler } from './entity';
import { FeaturedVideoHandler } from './featured-video';
import { ImprovementRecommendationHandler } from './improvement-recommendation';
import { KeynoteHandler } from './keynote';
import { OfferingHandler } from './offering';
import { OfferingStackHandler } from './offering-stack';
import { ProductHandler } from './product';
import { ReplayHandler } from './replay';

// hash map of model name with handler
export const handlers: Record<string, SyncHandler> = {
  campaign: new CampaignHandler(),
  challenge: new ChallengeHandler(),
  course: new CourseHandler(),
  'daily-fire': new DailyFireHandler(),
  entity: new EntityHandler(),
  event: new ReplayHandler(),
  'featured-video': new FeaturedVideoHandler(),
  keynote: new KeynoteHandler(),
  'improvement-recommendation': new ImprovementRecommendationHandler(),
  product: new ProductHandler(),
  offering: new OfferingHandler(),
  'offering-stack': new OfferingStackHandler(),
  dashboard: new DashboardCardHandler()
};
