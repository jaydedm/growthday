/**
 * Model definition for enterprise-scorecard
 */
export interface IEnterpriseScorecard {
  id: number;
  description?: string;
  previewContent?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
