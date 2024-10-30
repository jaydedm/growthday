import { IFile } from './file';

/**
 * Model definition for achievement-certificate
 */
export interface IAchievementCertificate {
  id: number;
  title?: string;
  description?: string;
  template?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
