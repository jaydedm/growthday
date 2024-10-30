import { IPromptsCategories } from './prompts-categories';

/**
 * Model definition for prompt
 */
export interface IPrompts {
  id: number;
  prompt?: string;
  prompts_category?: IPromptsCategories;
  prompt_text?: string;
  order?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
