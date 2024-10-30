import { IFile } from './file';

/**
 * Model definition for Notification
 */
export interface INotification {
  id: number;
  notificationHeader?: string;
  notificationBody?: string;
  notificationImage?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
