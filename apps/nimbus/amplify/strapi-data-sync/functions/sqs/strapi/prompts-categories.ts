import { IFile } from './file';

/**
 * Model definition for prompts-category
 */
export interface IPromptsCategories {
  id: number;
  category_id?: number;
  prompt_category?: string;
  background?: IFile;
  order?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
