import { IUser } from './user';

/**
 * Model definition for token
 */
export interface IToken {
  id: number;
  user?: IUser;
  token?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
