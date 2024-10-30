import { IPermission } from './permission';
import { IUser } from './user';

/**
 * Model definition for role
 */
export interface IRole {
  id: number;
  name: string;
  description?: string;
  type?: string;
  permissions?: IPermission[];
  users?: IUser[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
