import { ICourseLessons } from './course-lessons';
import { ICourses } from './courses';

/**
 * Model definition for course-bucket
 */
export interface ICourseBuckets {
  id: number;
  name?: string;
  description?: string;
  courses?: ICourses[];
  order?: number;
  course_lessons?: ICourseLessons[];
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
