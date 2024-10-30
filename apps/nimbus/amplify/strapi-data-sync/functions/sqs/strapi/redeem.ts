import { IFile } from './file';

/**
 * Model definition for redeem
 */
export interface IRedeem {
  id: number;
  heading?: string;
  title?: string;
  image?: IFile;
  footer?: string;
  purchaseButtonText?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
