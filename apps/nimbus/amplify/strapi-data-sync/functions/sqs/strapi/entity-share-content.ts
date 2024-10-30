import { IEntityImage } from './entity-image';

/**
 * Model definition for EntityShareContent
 */
export interface IEntityShareContent {
  id: number;
  title?: string;
  description?: string;
  images: IEntityImage[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
