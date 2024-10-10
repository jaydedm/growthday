/**
 * Model definition for Keyword-group
 */
export interface IKeywordGroup {
  id: number;
  name: string;
  keywords: { [key: string]: any };
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
