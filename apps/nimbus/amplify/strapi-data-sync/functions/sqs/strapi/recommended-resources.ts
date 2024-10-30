import { ICourses } from './courses';
import { IFile } from './file';

/**
 * Model definition for recommended-resource
 */
export interface IRecommendedResources {
  id: number;
  title?: string;
  recommended_courses?: ICourses[];
  description?: string;
  thumb?: IFile;
  link?: string;
  newTab?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
