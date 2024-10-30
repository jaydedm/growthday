import { IIntent } from './intent';
import { IIntentCategory } from './intent-category';

/**
 * Model definition for IntentList
 */
export interface IIntentList {
  id: number;
  intentGroup: IIntent[];
  title: string;
  categories?: IIntentCategory[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
