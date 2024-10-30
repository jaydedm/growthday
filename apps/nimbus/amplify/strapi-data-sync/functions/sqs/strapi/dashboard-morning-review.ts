import { IFile } from './file';

/**
 * Model definition for dashboard-morning-review
 */
export interface IDashboardMorningReview {
  id: number;
  prompt?: string;
  image?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
