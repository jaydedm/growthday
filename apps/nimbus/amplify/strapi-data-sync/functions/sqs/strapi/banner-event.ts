/**
 * Model definition for banner-event
 */
export interface IBannerEvent {
  id: number;
  countdownEventMsg?: string;
  eventMsg?: string;
  linkEvent?: string;
  nextEvent?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
