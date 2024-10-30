import { IFile } from './file';

/**
 * Model definition for Flow-Media
 */
export interface IFlowMedia {
  id: number;
  image?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
