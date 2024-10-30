import { ISingleField } from './single-field';

/**
 * Model definition for FormFields
 */
export interface IFormFields {
  id: number;
  SingleField?: ISingleField;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
