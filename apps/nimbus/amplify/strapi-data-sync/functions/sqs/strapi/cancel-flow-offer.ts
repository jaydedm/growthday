import { IFile } from './file';

/**
 * Model definition for Cancel-Flow-Offer
 */
export interface ICancelFlowOffer {
  id: number;
  title?: string;
  image?: IFile;
  name?: string;
  price?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
