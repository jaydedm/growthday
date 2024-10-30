import { IFile } from './file';

/**
 * Model definition for achievement-coin
 */
export interface IAchievementCoin {
  id: number;
  title?: string;
  description?: string;
  value?: number;
  image?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
