import { IFile } from './file';

/**
 * Model definition for media
 */
export interface IMedia {
  id: number;
  vimeoId?: string;
  wistiaId?: string;
  url?: string;
  file?: IFile;
  cover?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
