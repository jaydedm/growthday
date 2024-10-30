import { IIntentList } from './intent-list';

/**
 * Model definition for IntentSelect
 */
export interface IIntentSelect {
  id: number;
  intentList?: IIntentList;
  inputRequired: boolean;
  min?: number;
  max?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
