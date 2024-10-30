import { IBanner } from './banner';
import { ICommonShare } from './common-share';
import { IContentTags } from './content-tags';
import { ICourseChapters } from './course-chapters';
import { ICourseLessons } from './course-lessons';
import { IEntitlementCheck } from './entitlement-check';
import { IFile } from './file';
import { IRecommendedResources } from './recommended-resources';

/**
 * Model definition for course
 */
export interface ICourses {
  id: number;
  title?: string;
  rewardCoinsCount?: number;
  isFeatured?: boolean;
  order?: number;
  background?: IFile;
  course_lessons?: ICourseLessons[];
  recommended_resources?: IRecommendedResources[];
  isPublished?: boolean;
  content_tags?: IContentTags[];
  description?: string;
  course_chapters?: ICourseChapters[];
  isRecommendedPremium?: boolean;
  isRecommendedPro?: boolean;
  isRecommendedStarter?: boolean;
  titleUid?: string;
  isFree?: boolean;
  shareContent?: ICommonShare;
  banner?: IBanner;
  entitlement?: IEntitlementCheck;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
