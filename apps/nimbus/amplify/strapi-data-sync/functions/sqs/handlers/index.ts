import { SyncHandler } from '../sync-handler';
import { CourseHandler } from './course';
import { DailyFireHandler } from './daily-fire';
import { ReplayHandler } from './replay';
import { FeaturedVideoHandler } from './featured-video';
import { KeynoteHandler } from './keynote';

// hash map of model name with handler
export const handlers: Record<string, SyncHandler> = {
  'daily-fire': new DailyFireHandler(),
  'featured-video': new FeaturedVideoHandler(),
  course: new CourseHandler(),
  event: new ReplayHandler(),
  keynote: new KeynoteHandler()
};
