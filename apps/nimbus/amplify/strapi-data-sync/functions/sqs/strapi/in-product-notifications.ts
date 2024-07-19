/**
 * Model definition for in-product-notification
 */
export interface IInProductNotifications {
  id: number;
  name?: string;
  text?: string;
  isPublished?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
