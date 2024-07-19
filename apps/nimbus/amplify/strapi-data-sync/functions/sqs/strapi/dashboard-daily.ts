/**
 * Model definition for dashboard-daily
 */
export interface IDashboardDaily {
  id: number;
  seq?: number;
  creationDate?: string;
  dailyAudioURL?: string;
  dailyAudioDescription?: string;
  dailyInspiration?: string;
  dailyAudioFileURL?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
