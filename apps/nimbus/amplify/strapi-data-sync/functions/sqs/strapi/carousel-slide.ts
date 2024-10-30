import { IFile } from './file';

/**
 * Model definition for CarouselSlide
 */
export interface ICarouselSlide {
  id: number;
  title: string;
  image?: IFile;
  link: string;
  buttonText: string;
  order: number;
  description: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
