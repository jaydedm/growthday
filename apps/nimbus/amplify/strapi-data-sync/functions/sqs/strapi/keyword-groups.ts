/**
 * Model definition for Keyword-Group
 */
export interface IKeywordGroup {
  id: number;
  name: string;
  keywords?: string[] | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
