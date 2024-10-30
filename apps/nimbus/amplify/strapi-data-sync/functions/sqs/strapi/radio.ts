import { IOptionList } from './option-list';
import { IWebhooks } from './webhooks';

/**
 * Model definition for Radio
 */
export interface IRadio {
  id: number;
  optionList: IOptionList[];
  webhooks: IWebhooks[];
  inputRequired: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
