import { SyncHandler } from "../sync-handler";
import { DailyFireHandler } from "./daily-fire";

export const handlers: Record<string, SyncHandler> = {
  "daily-fire": new DailyFireHandler(),
};
