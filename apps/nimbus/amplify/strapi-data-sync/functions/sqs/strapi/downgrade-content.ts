/**
 * Model definition for downgrade-content
 */
export interface IDowngradeContent {
  id: number;
  title?: string;
  subTitle?: string;
  description?: string;
  buttonText?: string;
  linkText?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
