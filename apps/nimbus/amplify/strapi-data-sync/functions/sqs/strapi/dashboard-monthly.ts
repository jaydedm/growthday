import { IFile } from './file';

/**
 * Model definition for dashboard-monthly
 */
export interface IDashboardMonthly {
  id: number;
  seq?: number;
  creationDate?: string;
  monthlyVideoURL?: string;
  monthlyVideoDescription?: string;
  videoCoverImage?: IFile;
  surveryURL?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
