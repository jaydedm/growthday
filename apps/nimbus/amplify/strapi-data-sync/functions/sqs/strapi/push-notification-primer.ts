import { IFile } from './file';

/**
 * Model definition for Push Notification Primer
 */
export interface IPushNotificationPrimer {
  id: number;
  header?: string;
  description?: string;
  confirmButtonText?: string;
  closeButtonText?: string;
  sampleNotifications?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
