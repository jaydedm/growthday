/**
 * Model definition for Plan
 */
export interface IPlan {
  id: number;
  ALL_ACCESS_YEAR?: boolean;
  MASTERY_YEAR?: boolean;
  STARTER_YEAR?: boolean;
  BASIC_YEAR?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
