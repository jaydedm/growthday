import { IFile } from './file';

/**
 * Model definition for banner
 */
export interface IBanner {
  id: number;
  header: IFile;
  authors?: IFile[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
