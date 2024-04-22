import { kebabCase } from 'change-case';
import pluralize from 'pluralize';
import { ListMediaItem } from '../types';

export function getMediaPath(media: ListMediaItem) {
  return `/learn/${kebabCase(pluralize(media.entityType))}/${media.slugId}`;
}
