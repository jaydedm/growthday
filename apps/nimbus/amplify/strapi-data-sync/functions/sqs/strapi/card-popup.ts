/**
 * Model definition for cardPopup
 */
export interface ICardPopup {
  id: number;
  title?: string;
  description?: string;
  purchaseButtonText?: string;
  footer?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
