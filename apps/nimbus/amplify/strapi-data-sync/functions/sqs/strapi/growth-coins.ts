import { IFile } from './file';

/**
 * Model definition for growth-coin
 */
export interface IGrowthCoins {
  id: number;
  title?: string;
  description?: string;
  image?: IFile;
  icon?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
