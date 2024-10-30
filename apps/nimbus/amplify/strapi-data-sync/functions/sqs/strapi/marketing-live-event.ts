import { IEvents } from './events';

/**
 * Model definition for marketing-live-event
 */
export interface IMarketingLiveEvent {
  id: number;
  event?: IEvents;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
