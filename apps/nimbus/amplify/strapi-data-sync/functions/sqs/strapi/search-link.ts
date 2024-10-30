import { IFile } from './file';

/**
 * Model definition for Search-link
 */
export interface ISearchLink {
  id: number;
  title?: string;
  description?: string;
  link?: string;
  thumbnail?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
