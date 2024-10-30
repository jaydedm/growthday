import { IFile } from './file';

/**
 * Model definition for author
 */
export interface IAuthors {
  id: number;
  name?: string;
  bio?: string;
  profileImage?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
