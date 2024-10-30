/**
 * Model definition for mobile-app-version
 */
export interface IMobileAppVersion {
  id: number;
  androidVersion?: string;
  force?: boolean;
  user?: { [key: string]: any };
  iosVersion?: string;
  title?: string;
  subTitle?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
