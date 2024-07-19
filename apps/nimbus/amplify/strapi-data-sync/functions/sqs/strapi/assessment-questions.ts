/**
 * Model definition for AssessmentQuestions
 */
export interface IAssessmentQuestions {
  id: number;
  key?: string;
  question?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
