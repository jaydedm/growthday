import { IFile } from './file';

/**
 * Model definition for User-analytic
 */
export interface IUserAnalytic {
  id: number;
  label?: string;
  analyticId?: string;
  icon?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
