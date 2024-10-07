import { SyncHandler } from '../sync-handler';
import { ChallengeHandler } from './challenge';
import { CourseHandler } from './course';
import { DailyFireHandler } from './daily-fire';
import { EntityHandler } from './entity';
import { FeaturedVideoHandler } from './featured-video';
import { ImprovementRecommendationHandler } from './improvement-recommendation';
import { KeynoteHandler } from './keynote';
import { ReplayHandler } from './replay';

// hash map of model name with handler
export const handlers: Record<string, SyncHandler> = {
  challenge: new ChallengeHandler(),
  course: new CourseHandler(),
  'daily-fire': new DailyFireHandler(),
  entity: new EntityHandler(),
  event: new ReplayHandler(),
  'featured-video': new FeaturedVideoHandler(),
  keynote: new KeynoteHandler(),
  'improvement-recommendation': new ImprovementRecommendationHandler()
};
