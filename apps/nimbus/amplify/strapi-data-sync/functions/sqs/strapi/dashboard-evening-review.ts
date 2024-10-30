import { IFile } from './file';

/**
 * Model definition for dashboard-evening-review
 */
export interface IDashboardEveningReview {
  id: number;
  prompt?: string;
  assessment?: EnumDashboardEveningReviewAssessment;
  image?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export enum EnumDashboardEveningReviewAssessment {
  DAILY = 'DAILY',
  MONTHLY = 'MONTHLY'
}
