/**
 * Model definition for content
 */
export interface IContent {
  id: number;
  title?: string;
  description: string;
  ctaLabel?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
