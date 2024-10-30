import { ICommonShare } from './common-share';
import { ICourseLessons } from './course-lessons';
import { IFile } from './file';
import { INotification } from './notification';

/**
 * Model definition for daily-fire
 */
export interface IDailyFires {
  id: number;
  order?: number;
  course_lesson?: ICourseLessons;
  audioContent?: IFile;
  audioLink?: string;
  title?: string;
  publish_at?: string;
  shareContent?: ICommonShare;
  subTitle?: string;
  notification?: INotification;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
