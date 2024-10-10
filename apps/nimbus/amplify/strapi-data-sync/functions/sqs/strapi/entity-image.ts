import { IFile } from './file';

/**
 * Model definition for EntityImage
 */
export interface IEntityImage {
  id: number;
  imageType: EnumEntityImageImageType;
  image?: IFile;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export enum EnumEntityImageImageType {
  BACKGROUND = 'BACKGROUND',
  BANNER = 'BANNER',
  ENDED_BANNER = 'ENDED_BANNER',
  LANDSCAPE = 'LANDSCAPE',
  PORTRAIT = 'PORTRAIT',
  REPLAY_BANNER = 'REPLAY_BANNER',
  THUMBNAIL = 'THUMBNAIL',
  TITLE = 'TITLE'
}
