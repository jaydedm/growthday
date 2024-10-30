import { IMedia } from './media';

/**
 * Model definition for WelcomeVideo
 */
export interface IWelcomeVideo {
  id: number;
  autoPlay: boolean;
  video?: IMedia;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
