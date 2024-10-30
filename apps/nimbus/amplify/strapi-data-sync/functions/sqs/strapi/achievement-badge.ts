import { IFile } from './file';

/**
 * Model definition for achievement-badge
 */
export interface IAchievementBadge {
  id: number;
  title?: string;
  description?: string;
  image?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
