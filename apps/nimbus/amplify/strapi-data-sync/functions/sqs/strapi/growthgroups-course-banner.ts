import { IFile } from './file';

/**
 * Model definition for Growthgroups-course-banner
 */
export interface IGrowthgroupsCourseBanner {
  id: number;
  title: string;
  images: IFile[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
