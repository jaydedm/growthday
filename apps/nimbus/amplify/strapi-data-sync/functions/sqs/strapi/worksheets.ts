import { IFile } from './file';

/**
 * Model definition for worksheets
 */
export interface IWorksheets {
  id: number;
  link?: string;
  file?: IFile;
  name?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
