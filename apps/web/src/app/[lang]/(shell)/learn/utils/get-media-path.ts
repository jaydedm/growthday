import { SearchEntityItem } from '@/api/entities/types';
import { kebabCase } from 'change-case';
import pluralize from 'pluralize';

export function getMediaPath(media: SearchEntityItem) {
  return `/learn/${kebabCase(pluralize(media.type))}/${media.slugId}`;
}
