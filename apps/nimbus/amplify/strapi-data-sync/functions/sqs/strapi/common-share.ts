import { IFile } from './file';

/**
 * Model definition for common-share
 */
export interface ICommonShare {
  id: number;
  title?: string;
  description?: string;
  landscapeImage?: IFile;
  portraitImage?: IFile;
  url?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
