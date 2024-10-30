import { IFile } from './file';

/**
 * Model definition for Folder
 */
export interface IFolder {
  id: number;
  name: string;
  pathId: number;
  parent?: IFolder;
  children?: IFolder[];
  files?: IFile[];
  path: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
