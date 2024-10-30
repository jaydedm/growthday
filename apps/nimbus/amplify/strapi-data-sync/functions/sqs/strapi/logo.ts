import { IFile } from './file';

/**
 * Model definition for Logo
 */
export interface ILogo {
  id: number;
  image?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
