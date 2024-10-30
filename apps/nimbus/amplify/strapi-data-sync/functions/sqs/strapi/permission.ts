import { IRole } from './role';

/**
 * Model definition for permission
 */
export interface IPermission {
  id: number;
  action: string;
  role?: IRole;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
