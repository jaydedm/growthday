import { IFields } from './fields';

/**
 * Model definition for SingleField
 */
export interface ISingleField {
  id: number;
  Fields: IFields[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
