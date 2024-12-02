/**
 * Model definition for Product-namespace
 */
export interface IProductNamespace {
  id: number;
  name: string;
  description?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
