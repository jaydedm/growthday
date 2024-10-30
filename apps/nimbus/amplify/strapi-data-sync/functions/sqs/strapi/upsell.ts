import { IUpsells } from './upsells';

/**
 * Model definition for upsell
 */
export interface IUpsell {
  id: number;
  list: IUpsells[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
