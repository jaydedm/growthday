/**
 * Model definition for content-tag
 */
export interface IContentTags {
  id: number;
  name?: string;
  order?: number;
  tagId?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
