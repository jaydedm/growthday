import { IWebhooks } from './webhooks';

/**
 * Model definition for ShortAnswer
 */
export interface IShortAnswer {
  id: number;
  placeholder: string;
  charLimit: number;
  webhooks: IWebhooks[];
  inputRequired: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
