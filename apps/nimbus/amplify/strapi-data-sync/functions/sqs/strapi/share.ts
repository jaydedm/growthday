import { IShareWithType } from './share-with-type';

/**
 * Model definition for share
 */
export interface IShare {
  id: number;
  list: IShareWithType[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
