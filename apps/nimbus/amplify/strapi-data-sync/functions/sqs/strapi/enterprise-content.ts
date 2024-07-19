/**
 * Model definition for enterprise-content
 */
export interface IEnterpriseContent {
  id: number;
  growthGroupDescription?: string;
  communityDescription?: string;
  scorecardDescription?: string;
  scorecardQuickSetupDescription?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
