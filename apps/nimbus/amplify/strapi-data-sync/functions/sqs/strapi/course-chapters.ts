import { ICourseLessons } from './course-lessons';
import { ICourses } from './courses';

/**
 * Model definition for course-chapter
 */
export interface ICourseChapters {
  id: number;
  name?: string;
  description?: string;
  course?: ICourses;
  course_lessons?: ICourseLessons[];
  order?: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
