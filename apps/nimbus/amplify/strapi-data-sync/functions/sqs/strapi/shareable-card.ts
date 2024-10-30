import { IFile } from './file';

/**
 * Model definition for shareable-card
 */
export interface IShareableCard {
  id: number;
  title?: string;
  descroption?: string;
  background?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
