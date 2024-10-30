import { IFolder } from './folder';

/**
 * Model definition for File
 */
export interface IFile {
  id: number;
  name: string;
  alternativeText?: string;
  caption?: string;
  width?: number;
  height?: number;
  formats?: { [key: string]: any };
  hash: string;
  ext?: string;
  mime: string;
  size: number;
  url: string;
  previewUrl?: string;
  provider: string;
  provider_metadata?: { [key: string]: any };
  related?: any;
  folder?: IFolder;
  folderPath: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
