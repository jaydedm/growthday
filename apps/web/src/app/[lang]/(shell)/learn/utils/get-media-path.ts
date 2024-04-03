import { kebabCase } from 'change-case';
import { ListMediaItem } from '../types';

export function getMediaPath(media: ListMediaItem) {
  return `/learn/${kebabCase(media.mediaType)}s/${media.slugId}`;
}
