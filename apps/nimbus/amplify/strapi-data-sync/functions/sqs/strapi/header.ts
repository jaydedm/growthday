/**
 * Model definition for Header
 */
export interface IHeader {
  id: number;
  label: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
