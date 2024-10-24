/**
 * Model definition for dashboard-daily-fire
 */
export interface IDashboardDailyFire {
  id: number;
  title: string;
  description?: string;
  url: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
