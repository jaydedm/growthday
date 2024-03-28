import { SyncHandler } from "../sync-handler";
import { DailyFireHandler } from "./daily-fire";
import { FeaturedVideoHandler } from "./featured-video";

// hash map of model name with handler
export const handlers: Record<string, SyncHandler> = {
  "daily-fire": new DailyFireHandler(),
  "featured-video": new FeaturedVideoHandler(),
};
